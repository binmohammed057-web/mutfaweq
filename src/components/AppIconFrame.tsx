import { useEffect, useState } from 'react';
import { GraduationCapIcon } from './Icons';
import { isSafeImageSrc } from '../lib/utils';

interface AppIconFrameProps {
  src?: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12 rounded-xl',
  md: 'w-16 h-16 rounded-2xl',
  lg: 'w-24 h-24 rounded-3xl',
  xl: 'w-32 h-32 md:w-36 md:h-36 rounded-[28px]',
};

export function AppIconFrame({ src, alt, size = 'md', className = '' }: AppIconFrameProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || !isSafeImageSrc(src) || failed) {
    return (
      <div
        className={`${SIZE_MAP[size]} bg-gradient-to-br from-[#47B5E8] via-[#2166C1] to-[#15366B] flex items-center justify-center text-white shrink-0 shadow-md ${className}`}
        role="img"
        aria-label={alt}
      >
        <GraduationCapIcon
          className={size === 'sm' ? 'w-6 h-6' : size === 'md' ? 'w-8 h-8' : 'w-12 h-12'}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_MAP[size]} object-cover shrink-0 shadow-md bg-[#EBF3FB] ${className}`}
    />
  );
}
