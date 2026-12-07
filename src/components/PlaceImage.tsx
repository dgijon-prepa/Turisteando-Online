import { useState } from 'react';
import { Compass } from 'lucide-react';

interface PlaceImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function PlaceImage({ src, alt, className = '' }: PlaceImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#02486E] text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-8 h-8 mb-2 text-white/80" aria-hidden="true" />
        <span className="text-sm font-medium text-white/90 max-w-[24ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
