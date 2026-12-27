import React, { useEffect, useState } from 'react';
import { VyoraLogo } from '../brand/VyoraLogo';

export const VyoraBootSequence: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (import.meta.env.MODE === 'test') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.location.pathname.startsWith('/admin')) return;
    if (sessionStorage.getItem('vyora_booted') === '1') return;

    setVisible(true);
    let current = 0;
    const interval = window.setInterval(() => {
      current += Math.floor(Math.random() * 18) + 14;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(interval);
        window.setTimeout(() => {
          setFading(true);
          sessionStorage.setItem('vyora_booted', '1');
          window.setTimeout(() => setVisible(false), 320);
        }, 180);
      } else {
        setProgress(current);
      }
    }, 85);

    return () => window.clearInterval(interval);
  }, []);

  const skipIntro = () => {
    sessionStorage.setItem('vyora_booted', '1');
    setFading(true);
    window.setTimeout(() => setVisible(false), 200);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#060607] p-6 sm:p-10 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#1E2229] pb-4">
        <VyoraLogo />
        <button
          type="button"
          onClick={skipIntro}
          className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#94969C] hover:text-[#C5FF3D]"
        >
          SKIP SEQUENCE [ESC]
        </button>
      </div>

      <div className="mx-auto w-full max-w-xl space-y-6">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
          <span>DWG NO. VYR-2026 // BOOTING STUDIO</span>
          <span>{progress}%</span>
        </div>

        <div className="h-1 w-full bg-[#161920] overflow-hidden">
          <div
            className="h-full bg-[#C5FF3D] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#72757C]">
          <div>01 // WEBSITES</div>
          <div className="text-center">02 // APPS</div>
          <div className="text-right">03 // VIDEO</div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#1E2229] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#72757C]">
        <span>VYORA® DIGITAL CREATIVE STUDIO</span>
        <span>MAKE IDEAS MATTER.</span>
      </div>
    </div>
  );
};
