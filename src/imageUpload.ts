export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MEMORY_IMAGE_ASPECT = 4 / 3;

export interface VideoUploadResult {
  ok: boolean;
  url?: string;
  error?: string;
}

export interface ImageUploadResult {
  dataUrl: string;
  width: number;
  height: number;
  originalDataUrl?: string;
}

export interface VideoPosterResult {
  dataUrl: string;
  width: number;
  height: number;
}

function getCropRect(
  srcWidth: number,
  srcHeight: number,
  aspect?: number
): { x: number; y: number; width: number; height: number } {
  if (!aspect || !Number.isFinite(aspect) || aspect <= 0) {
    return { x: 0, y: 0, width: srcWidth, height: srcHeight };
  }
  const sourceAspect = srcWidth / srcHeight;
  if (sourceAspect > aspect) {
    const width = srcHeight * aspect;
    return { x: (srcWidth - width) / 2, y: 0, width, height: srcHeight };
  }
  const height = srcWidth / aspect;
  return { x: 0, y: 0, width: srcWidth, height };
}

function renderCroppedImage(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  maxDim: number,
  quality: number,
  aspect?: number,
  preferWebp = false
): ImageUploadResult {
  const rect = getCropRect(srcWidth, srcHeight, aspect);
  const scale = Math.min(1, maxDim / Math.max(rect.width, rect.height));
  const width = Math.max(1, Math.round(rect.width * scale));
  const height = aspect
    ? Math.max(1, Math.round(width / aspect))
    : Math.max(1, Math.round(rect.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', width: 0, height: 0 };
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, width, height);
  if (preferWebp) {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return { dataUrl: webp, width, height };
    }
  }
  return { dataUrl: canvas.toDataURL('image/jpeg', quality), width, height };
}

/**
 * Upload a video file as multipart form data. This keeps large files out of
 * the JSON payloads and lets the page load only the video metadata until
 * someone presses play.
 */
export function uploadVideoFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<VideoUploadResult> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('video/') || file.size > MAX_VIDEO_BYTES) {
      resolve({ ok: false, error: 'Please choose a video under 50 MB.' });
      return;
    }
    const form = new FormData();
    form.append('file', file);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/video_upload.php');
    xhr.withCredentials = true;
    xhr.responseType = 'json';
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };
    xhr.onload = () => {
      const data = xhr.response || null;
      if (xhr.status >= 200 && xhr.status < 300 && data && data.ok === true && typeof data.url === 'string') {
        resolve({ ok: true, url: data.url });
      } else {
        resolve({
          ok: false,
          error:
            (data && typeof data.error === 'string' && data.error) ||
            'The video upload failed. Please try again.',
        });
      }
    };
    xhr.onerror = () => resolve({ ok: false, error: 'Network error while uploading the video.' });
    xhr.onabort = () => resolve({ ok: false, error: 'Video upload cancelled.' });
    xhr.send(form);
  });
}

export function readVideoAsDataUrl(file: File, maxBytes = 5 * 1024 * 1024): Promise<string> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('video/') || file.size > maxBytes) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

export function captureVideoPosterResult(
  src: string,
  maxDim = 720,
  quality = 0.84,
  aspect?: number
): Promise<VideoPosterResult> {
  return new Promise((resolve) => {
    if (!src) {
      resolve({ dataUrl: '', width: 0, height: 0 });
      return;
    }
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    let settled = false;
    const finish = (result: VideoPosterResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.pause();
      video.removeAttribute('src');
      video.load();
      resolve(result);
    };
    const draw = () => {
      if (settled) return;
      if (!video.videoWidth || !video.videoHeight) {
        finish({ dataUrl: '', width: 0, height: 0 });
        return;
      }
      try {
        const rendered = renderCroppedImage(video, video.videoWidth, video.videoHeight, maxDim, quality, aspect);
        finish(rendered.dataUrl
          ? { dataUrl: rendered.dataUrl, width: rendered.width, height: rendered.height }
          : { dataUrl: '', width: 0, height: 0 });
      } catch {
        finish({ dataUrl: '', width: 0, height: 0 });
      }
    };
    const timer = setTimeout(draw, 4000);
    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(0.15, Math.max(0.01, (video.duration || 1) / 10));
      } catch {
        draw();
      }
    };
    video.onseeked = draw;
    video.onerror = () => finish({ dataUrl: '', width: 0, height: 0 });
    video.src = src;
    video.load();
  });
}

export async function captureVideoPoster(
  src: string,
  maxDim = 720,
  quality = 0.84,
  aspect?: number
): Promise<string> {
  const result = await captureVideoPosterResult(src, maxDim, quality, aspect);
  return result.dataUrl;
}

export function readImageWithMeta(
  file: File,
  maxDim = 1800,
  quality = 0.86,
  aspect?: number
): Promise<ImageUploadResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ dataUrl: '', width: 0, height: 0 });
    reader.onload = () => {
      const src = String(reader.result || '');
      if (!src || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve({ dataUrl: src, width: 0, height: 0 });
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const rendered = renderCroppedImage(
            img,
            img.naturalWidth,
            img.naturalHeight,
            maxDim,
            quality,
            aspect,
            true
          );
          if (!rendered.dataUrl) {
            resolve({
              dataUrl: src,
              width: img.naturalWidth,
              height: img.naturalHeight,
              originalDataUrl: src,
            });
            return;
          }
          resolve({
            ...rendered,
            originalDataUrl: aspect ? src : undefined,
          });
        } catch {
          resolve({
            dataUrl: src,
            width: img.naturalWidth,
            height: img.naturalHeight,
            originalDataUrl: src,
          });
        }
      };
      img.onerror = () => resolve({ dataUrl: src, width: 0, height: 0 });
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export async function readImageAsDataUrl(
  file: File,
  maxDim = 1800,
  quality = 0.86,
  aspect?: number
): Promise<string> {
  const result = await readImageWithMeta(file, maxDim, quality, aspect);
  return result.dataUrl;
}
