export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export interface VideoUploadResult {
  ok: boolean;
  url?: string;
  error?: string;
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

export function captureVideoPoster(src: string, maxDim = 720, quality = 0.84): Promise<string> {
  return new Promise((resolve) => {
    if (!src) {
      resolve('');
      return;
    }
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    let settled = false;
    const finish = (value: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.pause();
      video.removeAttribute('src');
      video.load();
      resolve(value);
    };
    const draw = () => {
      if (settled) return;
      if (!video.videoWidth || !video.videoHeight) {
        finish('');
        return;
      }
      try {
        const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish('');
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/jpeg', quality));
      } catch {
        finish('');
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
    video.onerror = () => finish('');
    video.src = src;
    video.load();
  });
}

export function readImageAsDataUrl(file: File, maxDim = 1800, quality = 0.86): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      const src = String(reader.result || '');
      if (!src || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
          const width = Math.max(1, Math.round(img.naturalWidth * scale));
          const height = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          // Prefer WebP when the browser can encode it; fall back to JPEG.
          const webp = canvas.toDataURL('image/webp', quality);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
