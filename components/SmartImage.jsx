'use client';

import { useState } from 'react';
import { Sprout } from 'lucide-react';

export const SmartImage = ({ src, alt = '', className = '', iconClass = 'h-10 w-10' }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-sand via-cream to-clay-light text-forest/50 ${className}`}>
        <Sprout className={iconClass} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
