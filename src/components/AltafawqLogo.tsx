import { useId } from 'react';

interface AltafawqMarkProps {
  variant?: 'default' | 'light';
  className?: string;
}

export function AltafawqMark({ variant = 'default', className = 'w-11 h-10 shrink-0' }: AltafawqMarkProps) {
  const uid = useId().replace(/:/g, '');
  const capGradId = `cap-${uid}`;
  const bookGradId = `book-${uid}`;
  const isLight = variant === 'light';

  return (
    <svg viewBox="0 0 64 56" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={capGradId} x1="8" y1="6" x2="54" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#47B5E8" />
          <stop offset="0.55" stopColor="#2166C1" />
          <stop offset="1" stopColor="#15366B" />
        </linearGradient>
        <linearGradient id={bookGradId} x1="7" y1="38" x2="57" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#15366B" />
          <stop offset="0.5" stopColor="#2166C1" />
          <stop offset="1" stopColor="#47B5E8" />
        </linearGradient>
      </defs>
      <path d="M32 4L6 16.5L32 28.5L58 16.5L32 4Z" fill={isLight ? '#FFFFFF' : `url(#${capGradId})`} />
      <path
        d="M17 21.5V29.5C17 33.8 23.8 37.2 32 37.2C40.2 37.2 47 33.8 47 29.5V21.5L32 28.5L17 21.5Z"
        fill={isLight ? '#BAE6FD' : '#15366B'}
      />
      <path
        d="M53.5 18.5V31.5"
        stroke={isLight ? '#7DD3FC' : '#47B5E8'}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="53.5" cy="33" r="2.6" fill={isLight ? '#FFFFFF' : '#2166C1'} />
      <path
        d="M7 39C14.5 36.2 24.5 38.2 32 44.5C39.5 38.2 49.5 36.2 57 39V48.5C49.5 45.8 39.5 47.2 32 52.5C24.5 47.2 14.5 45.8 7 48.5V39Z"
        fill={isLight ? 'rgba(255,255,255,0.22)' : `url(#${bookGradId})`}
      />
      <path
        d="M11 38.2C17.5 36.4 25.5 38.4 32 43.2C38.5 38.4 46.5 36.4 53 38.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M32 44.2V52.2"
        stroke={isLight ? '#7DD3FC' : '#15366B'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface AltafawqLogoProps {
  variant?: 'default' | 'light' | 'compact';
  showTagline?: boolean;
  className?: string;
}

export function AltafawqLogo({
  variant = 'default',
  showTagline = false,
  className = '',
}: AltafawqLogoProps) {
  const isLight = variant === 'light';
  const isCompact = variant === 'compact';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <AltafawqMark
        variant={isLight ? 'light' : 'default'}
        className={isCompact ? 'w-9 h-8 shrink-0' : 'w-11 h-10 shrink-0'}
      />

      <span className="flex flex-col leading-[1.24]">
        <span
          className={`font-display font-extrabold whitespace-nowrap leading-[1.26] ${
            isCompact ? 'text-xl' : 'text-2xl'
          } ${isLight ? 'text-white' : 'text-[#15366B]'}`}
        >
          التفوق
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium mt-0.5 leading-[1.45] whitespace-nowrap ${
              isLight ? 'text-sky-100' : 'text-[#4B607C]'
            }`}
          >
            بوابتك نحو التميز العلمي
          </span>
        )}
      </span>
    </span>
  );
}
