export interface ImageMeta {
  width?: number;
  height?: number;
  placeholder?: string;
}

export function getImageAspectRatio(meta?: ImageMeta | null): number | undefined {
  const width = Number(meta?.width ?? 0);
  const height = Number(meta?.height ?? 0);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return undefined;
  }
  return width / height;
}

export function adaptiveMaxWidth(
  ratio: number | undefined,
  maxHeight?: number | string
): string | undefined {
  if (!ratio || !Number.isFinite(ratio) || ratio <= 0 || maxHeight === undefined || maxHeight === null) {
    return undefined;
  }
  const height = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight.trim();
  if (!height) return undefined;
  return `min(100%, calc(${height} * ${ratio.toFixed(6)}))`;
}
