import React from 'react';
import { useStudio } from '../../context/StudioContext';

interface VyoraLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Original geometric futuristic VYORA mark + wordmark.
 */
export const VyoraLogo: React.FC<VyoraLogoProps> = ({ compact = false, className = '' }) => {
  const { settings } = useStudio();

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {settings.logoUrl ? (
        <img
          src={settings.logoUrl}
          alt={settings.studioName}
          className="h-8 w-8 object-contain"
        />
      ) : (
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <polygon
            points="4,6 13,6 18,22 23,6 32,6 20,31 16,31"
            fill="none"
            stroke="var(--vyora-accent, #C5FF3D)"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="14,6 22,6 18,16"
            fill="var(--vyora-accent, #C5FF3D)"
          />
          <line
            x1="6"
            y1="31"
            x2="30"
            y2="31"
            stroke="var(--vyora-text, #F2F2ED)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
        </svg>
      )}
      {!compact && (
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-lg font-bold tracking-[0.18em] text-[#F2F2ED]">
            {settings.shortName || 'VYORA'}
          </span>
          <span className="font-mono text-[10px] text-[#C5FF3D] align-top">®</span>
        </div>
      )}
    </div>
  );
};
