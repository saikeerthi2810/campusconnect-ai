import React from 'react';

export function BrandLogo({ size = 'md', showSubtext = true }) {
  const isHero = size === 'hero';
  const iconBox = isHero
    ? 'w-12 h-12 rounded-[15px]'
    : size === 'sm'
    ? 'w-8 h-8 rounded-[10px]'
    : 'w-9 h-9 rounded-[11px]';

  const svgSize = isHero ? 'w-7 h-7' : 'w-5 h-5';
  const titleClass = isHero
    ? 'text-xl sm:text-2xl font-bold tracking-tight text-[#F1F5F9]'
    : 'text-[15px] font-bold tracking-tight text-[#F1F5F9]';
  const subClass = isHero
    ? 'text-xs font-medium text-[#94A3B8]'
    : 'text-[11px] font-medium text-[#94A3B8]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-[#0F2744] via-[#173A5E] to-[#168B8A] border border-[#2DD4BF]/35 flex items-center justify-center shadow-[0_4px_20px_rgba(22,139,138,0.28)] shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className={svgSize} fill="none">
          {/* Interconnected geometric pathway lines */}
          <path
            d="M7 23C10.5 19 13 17 16 17C19 17 21.5 19 25 23"
            stroke="#5EEAD4"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M6.5 11.5L16 16.5L25.5 11.5"
            stroke="#2DD4BF"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
          />
          <path
            d="M16 6V16.5"
            stroke="#99F6E4"
            strokeWidth="1.75"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Outer pathway nodes */}
          <circle cx="6.5" cy="11.5" r="2.1" fill="#1E3A5F" stroke="#5EEAD4" strokeWidth="1.4" />
          <circle cx="25.5" cy="11.5" r="2.1" fill="#1E3A5F" stroke="#5EEAD4" strokeWidth="1.4" />
          <circle cx="16" cy="5.5" r="2.1" fill="#168B8A" stroke="#99F6E4" strokeWidth="1.4" />
          {/* Subtle human-centred focal node */}
          <circle cx="16" cy="14.2" r="2.5" fill="#F1F5F9" />
          <path
            d="M11.8 22.5C12.3 19.9 13.9 18.6 16 18.6C18.1 18.6 19.7 19.9 20.2 22.5"
            stroke="#F1F5F9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight text-left">
        <div className={titleClass}>
          CampusConnect <span className="text-[#2DD4BF]">AI</span>
        </div>
        {showSubtext && (
          <div className={subClass}>Student Support &amp; Intelligent Routing</div>
        )}
      </div>
    </div>
  );
}
