import React, { useState } from 'react';
import { adaptiveMaxWidth, getImageAspectRatio, type ImageMeta } from '../imageLayout';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> {
  src: string;
  alt: string;
  meta?: ImageMeta;
  wrapperClassName?: string;
  priority?: boolean;
  fill?: boolean;
  maxHeight?: number | string;
  animateResize?: boolean;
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
  maxHeight,
  animateResize = false,
  style,
  sizes,
  ...rest
}: SmartImageProps) {
  const [loadedSrc, setLoadedSrc] = useState('');
  const [measured, setMeasured] = useState<{ src: string; width: number; height: number } | null>(null);

  const loaded = Boolean(src) && loadedSrc === src;
  const naturalWidth = measured?.src === src ? measured.width : Number(meta?.width ?? 0);
  const naturalHeight = measured?.src === src ? measured.height : Number(meta?.height ?? 0);
  const ratio = naturalWidth > 0 && naturalHeight > 0 ? naturalWidth / naturalHeight : undefined;
  const maxWidth = fill ? undefined : adaptiveMaxWidth(ratio, maxHeight);
  const variants = getApiImageVariants(src);
  const placeholder = meta?.placeholder || '';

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
      const image = event.currentTarget;
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        setMeasured({ src, width: image.naturalWidth, height: image.naturalHeight });
      }
      setLoadedSrc(src);
      rest.onLoad?.(event);
    },
    className: imgClass,
    style,
  };

  const widthAttr = naturalWidth > 0 ? naturalWidth : undefined;
  const heightAttr = naturalHeight > 0 ? naturalHeight : undefined;

  const wrapperClass = fill
    ? `absolute inset-0 block h-full w-full overflow-hidden ${wrapperClassName}`
    : `relative block w-full overflow-hidden ${maxWidth ? 'mx-auto ' : ''}${animateResize ? 'transition-[max-width] duration-500 ease-out ' : ''}${wrapperClassName}`;

  const wrapperStyle: React.CSSProperties | undefined = fill
    ? undefined
    : {
        aspectRatio: ratio ? `${naturalWidth} / ${naturalHeight}` : undefined,
        maxWidth,
      };

  return (
    <span className={wrapperClass} style={wrapperStyle}>
      {placeholder && !loaded && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-md"
        />
      )}
      {variants ? (
        <picture className={fill ? 'block h-full w-full' : 'block w-full'}>
          {variants.avif && <source type="image/avif" srcSet={variants.avif} sizes={sizes} />}
          {variants.webp && <source type="image/webp" srcSet={variants.webp} sizes={sizes} />}
          <img
            {...imgProps}
            src={src}
            srcSet={variants.jpeg}
            sizes={sizes}
            width={widthAttr}
            height={heightAttr}
          />
        </picture>
      ) : (
        <img {...imgProps} src={src} width={widthAttr} height={heightAttr} />
      )}
    </span>
  );
}
