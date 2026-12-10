import { useState } from 'react';

export default function SafeImage({ src, alt, className = '', ...props }) {
  const [imgSrc, setImgSrc] = useState(src || '/crop-fallback.svg');

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (imgSrc !== '/crop-fallback.svg') {
          setImgSrc('/crop-fallback.svg');
        }
      }}
      {...props}
    />
  );
}

