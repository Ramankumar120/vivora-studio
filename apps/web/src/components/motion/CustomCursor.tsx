import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [isInteractive, setIsInteractive] = useState(false);

  const reticleRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as HTMLElement | null;
      const interactiveEl = el?.closest('a, button, [data-cursor]') as HTMLElement | null;
      const customText = interactiveEl?.getAttribute('data-cursor-label') || '';
      setIsInteractive(Boolean(interactiveEl));
      setLabel(customText);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
    };
  }, [pathname]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 -ml-1 -mt-1 hidden md:block"
      >
        <div className="h-2 w-2 bg-[#C5FF3D]" />
      </div>

      <div
        ref={reticleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 hidden md:flex items-center justify-center"
      >
        <div
          className={`-ml-5 -mt-5 flex h-10 w-10 items-center justify-center border transition-all duration-150 ${
            isInteractive
              ? 'scale-125 border-[#C5FF3D] bg-[#C5FF3D]/10'
              : 'scale-100 border-[#C5FF3D]/45 bg-transparent'
          }`}
        >
          {label && (
            <span className="translate-y-7 whitespace-nowrap rounded-sm bg-[#C5FF3D] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#060607]">
              {label}
            </span>
          )}
        </div>
      </div>
    </>
  );
};
