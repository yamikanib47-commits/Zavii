import React from 'react';

interface ZaviiLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const ZaviiLogo: React.FC<ZaviiLogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const heightClass =
    size === 'sm' ? 'h-[24px]' : 'h-[27px] sm:h-[29px]';

  return (
    <img
      src="/assets/aistudio/Pasted_SVG_fcf3d8be.svg"
      alt="Zavii"
      className={`w-auto object-contain select-none shrink-0 ${heightClass} ${className}`}
    />
  );
};
