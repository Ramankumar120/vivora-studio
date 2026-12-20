import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [active, setActive] = useState(false);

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

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [data-cursor="interactive"]');
      setActive(Boolean(interactive));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [pathname]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - (active ? 18 : 8)}px, ${pos.y - (active ? 18 : 8)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-150 ${
          active
            ? 'h-9 w-9 border-[#C5FF3D] bg-[#C5FF3D]/15 scale-110'
            : 'h-4 w-4 border-[#C5FF3D]/80 bg-[#C5FF3D]/60'
        }`}
      />
    </div>
  );
};
