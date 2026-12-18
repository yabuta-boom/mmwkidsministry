import React, { useState } from 'react';
import type { ImageMeta } from '../imageLayout';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> {
  src: string;
  alt: string;
  meta?: ImageMeta;
  wrapperClassName?: string;
  priority?: boolean;
  fill?: boolean;
  fit?: 'cover' | 'contain';
  position?: 'top' | 'center' | 'bottom';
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

export default function SmartImage({
  src,
  alt,
  meta,
  wrapperClassName = '',
  className = '',
  priority = false,
  fill = false,
  fit = 'cover',
  position = 'top',
  sizes,
  ...rest
}: SmartImageProps) {
  const [loadedSrc, setLoadedSrc] = useState('');
  const loaded = Boolean(src) && loadedSrc === src;
  const variants = getApiImageVariants(src);
  const placeholder = meta?.placeholder || '';

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';
  const positionClass =
    position === 'center' ? 'object-center' : position === 'bottom' ? 'object-bottom' : 'object-top';

  const imgClass = [
    'block h-full w-full',
    fitClass,
    positionClass,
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
      setLoadedSrc(src);
      rest.onLoad?.(event);
    },
    className: imgClass,
  };

  const wrapperClass = fill
    ? `absolute inset-0 block h-full w-full overflow-hidden ${wrapperClassName}`
    : `relative block h-full w-full overflow-hidden ${wrapperClassName}`;

  return (
    <span className={wrapperClass}>
      {placeholder && !loaded && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-md"
        />
      )}
      {variants ? (
        <picture className="block h-full w-full">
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
