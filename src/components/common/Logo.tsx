interface LogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md';
}

export function Logo({ showWordmark = true, size = 'md' }: LogoProps) {
  const boxSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-[17.5px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 group">
      <span
        className={`${boxSize} rounded-[9px] bg-linear-to-b from-[#1E2028] to-[#111216] border border-white/15 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(18,19,22,0.24)] transition-transform duration-300 ease-out group-hover:scale-105`}
        aria-hidden="true"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="3" width="7" height="5" rx="2.2" fill="#FFFFFF" />
          <path
            d="M17.5 4.2L21.2 7.5L17.5 10.8L13.8 7.5L17.5 4.2Z"
            fill="#8C9BFF"
          />
          <rect x="13.5" y="15.5" width="7.5" height="5.2" rx="1.6" fill="#FFFFFF" />
          <path
            d="M10 5.5H12.5M17.5 10.8V15.5M6.5 8V18H13.5"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} font-bold tracking-[-0.03em] text-[#121316] transition-colors`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          FlowCraft
        </span>
      )}
    </span>
  );
}
