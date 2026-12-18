import React, { useState } from 'react';

type ImageMeta = { width?: number; height?: number; placeholder?: string };

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> {
  src: string;
  alt: string;
  meta?: ImageMeta;
  /** Wrapper element class. The wrapper keeps the natural aspect ratio while loading. */
  wrapperClassName?: string;
  /** Above-the-fold images load right away instead of being deferred. */
  priority?: boolean;
  /** Fill a positioned parent (object-cover) instead of keeping natural height. */
  fill?: boolean;
}

const API_IMAGE_PREFIX = '/api/image.php';
const WIDTHS = [400, 640, 960, 1280, 1600];

function buildVariantUrl(base: URL, width: number, format: string): string {
  const next = new URL(base.toString());
  next.searchParams.set('w', String(width));
  next.searchParams.set('f', format);
  return next.pathname + next.search;
}

function getApiImageVariants(src: string): { avif: string; webp: string; jpeg: string } | null {
  if (!src.startsWith(API_IMAGE_PREFIX)) return null;
  try {
    const base = new URL(src, window.location.origin);
    // Do not request widths larger than the original photo.
    const natural = Number(base.searchParams.get('nw') || 0);
    const usable = natural > 0 ? WIDTHS.filter((w) => w <= natural) : WIDTHS;
    const widths = usable.length > 0 ? usable : [WIDTHS[0]];
    const make = (format: string) =>
      widths.map((w) => `${buildVariantUrl(base, w, format)} ${w}w`).join(', ');
    return { avif: make('avif'), webp: make('webp'), jpeg: make('jpeg') };
  } catch {
    return null;
  }
}

/**
 * Responsive image with lazy loading, AVIF/WebP sources and a blur-up
 * placeholder. Uploaded gallery photos keep their natural aspect ratio.
 */
export default function SmartImage({
  src,
  alt,
  meta,
  wrapperClassName = '',
  className = '',
  priority = false,
  fill = false,
  style,
  sizes,
  ...rest
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const variants = getApiImageVariants(src);
  const placeholder = meta?.placeholder || '';
  const aspectRatio =
    meta?.width && meta?.height ? `${meta.width} / ${meta.height}` : undefined;

  const imgClass = [
    fill
      ? 'block w-full h-full object-contain'
      : 'block w-full h-auto object-contain',
    'transition-opacity duration-500',
    loaded ? 'opacity-100' : 'opacity-0',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const imgProps: React.ImgHTMLAttributes<HTMLImageElement> = {
    ...rest,
    alt,
    loading: priority ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : undefined,
    decoding: 'async',
    onLoad: (event) => {
      setLoaded(true);
      rest.onLoad?.(event);
    },
    className: imgClass,
    style,
  };

  return (
    <span
      className={`${fill ? 'absolute inset-0 block h-full w-full' : 'relative block w-full'} overflow-hidden ${wrapperClassName}`}
      style={fill ? undefined : { aspectRatio: loaded ? undefined : aspectRatio }}
    >
      {placeholder && !loaded && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md"
        />
      )}
      {variants ? (
        <picture>
          {variants.avif && <source type="image/avif" srcSet={variants.avif} sizes={sizes} />}
          {variants.webp && <source type="image/webp" srcSet={variants.webp} sizes={sizes} />}
          <img {...imgProps} src={src} srcSet={variants.jpeg} sizes={sizes} />
        </picture>
      ) : (
        <img {...imgProps} src={src} />
      )}
    </span>
  );
}
