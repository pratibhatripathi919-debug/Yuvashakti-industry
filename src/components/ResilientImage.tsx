import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full bg-slate-100 text-slate-600 flex flex-col items-center justify-center p-8 text-center gap-2 ${className}`}
      >
        <Building2 className="w-8 h-8 text-slate-400" />
        <span className="text-sm font-semibold text-slate-800">{fallbackTitle}</span>
        {fallbackSubtitle && <span className="text-xs text-slate-500">{fallbackSubtitle}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
