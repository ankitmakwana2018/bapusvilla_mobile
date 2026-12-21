import React, { useState } from 'react';
import { Home } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAE4D8] to-[#D8CFC0] text-[#1A3B30] dark:from-[#1B3129] dark:to-[#10201A] dark:text-[#D8B46C] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Home className="h-7 w-7 opacity-60" />
        <span className="mt-1.5 max-w-[80%] truncate text-[11px] font-medium opacity-75">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
