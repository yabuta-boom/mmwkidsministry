import React, { useState } from 'react';
import SmartImage from './SmartImage';
import { adaptiveMaxWidth, getImageAspectRatio, type ImageMeta } from '../imageLayout';

interface AdaptiveImageFrameProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> {
  src: string;
  alt: string;
  meta?: ImageMeta;
  maxHeight?: number | string;
  frameClassName?: string;
  priority?: boolean;
  animateResize?: boolean;
  children?: React.ReactNode;
}

export default function AdaptiveImageFrame({
  src,
  alt,
  meta,
  maxHeight,
  frameClassName = '',
  priority = false,
  animateResize = false,
  children,
  className = '',
  sizes,
  onLoad,
  ...rest
}: AdaptiveImageFrameProps) {
  const [measured, setMeasured] = useState<{ src: string; width: number; height: number } | null>(null);
  const metaRatio = getImageAspectRatio(meta);
  const measuredRatio =
    measured?.src === src && measured.width > 0 && measured.height > 0
      ? measured.width / measured.height
      : undefined;
  const ratio = measuredRatio ?? metaRatio;
  const maxWidth = adaptiveMaxWidth(ratio, maxHeight);

  const handleLoad: React.ReactEventHandler<HTMLImageElement> = (event) => {
    const image = event.currentTarget;
    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
      setMeasured({ src, width: image.naturalWidth, height: image.naturalHeight });
    }
    onLoad?.(event);
  };

  return (
    <div
      className={`relative mx-auto w-full overflow-hidden ${animateResize ? 'transition-[max-width] duration-500 ease-out ' : ''}${frameClassName}`}
      style={maxWidth ? { maxWidth } : undefined}
    >
      <SmartImage
        {...rest}
        src={src}
        alt={alt}
        meta={meta}
        priority={priority}
        sizes={sizes}
        className={className}
        wrapperClassName="!w-full"
        onLoad={handleLoad}
      />
      {children}
    </div>
  );
}
