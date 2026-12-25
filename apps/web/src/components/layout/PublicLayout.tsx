import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { ArrowUpRight, Menu, Shield, X } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { useAuth } from '../../context/AuthContext';
import { VyoraLogo } from '../brand/VyoraLogo';

export const PublicLayout: React.FC = () => {
  const { settings } = useStudio();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const visibleNav = (settings.navigationLinks || []).filter((l) => l.visible !== false);

  return (
    <div className="min-h-screen flex flex-col bg-[#070708] text-[#F2F2ED]">
      {settings.announcementBanner?.enabled && (
        <div className="bg-[#C5FF3D] text-[#070708] px-4 py-2 text-center text-xs font-mono uppercase tracking-[0.18em]">
          {settings.announcementBanner.href ? (
            <Link to={settings.announcementBanner.href} className="hover:underline">
              {settings.announcementBanner.text}
            </Link>
          ) : (
            <span>{settings.announcementBanner.text}</span>
          )}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-[#23262C]/80 bg-[#070708]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5 sm:py-4">
          <Link to="/" aria-label="VYORA Studio Home" className="shrink-0">
            <VyoraLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 rounded-full border border-[#23262C]/90 bg-[#101113]/75 px-6 py-2">
            {visibleNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-[11px] font-mono uppercase tracking-[0.18em] transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#C5FF3D]' : 'text-[#94969C] hover:text-[#F2F2ED]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/project-inquiry"
              className="inline-flex items-center gap-2 rounded-full border border-[#C5FF3D] bg-[#C5FF3D] px-5 py-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#070708] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(197,255,61,0.28)]"
            >
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/project-inquiry"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#C5FF3D] px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#070708]"
            >
              Start Project
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-xl border border-[#23262C] bg-[#101113] p-2 text-[#F2F2ED]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#23262C] bg-[#0B0C0E]/95 backdrop-blur-xl px-4 sm:px-6 py-6 space-y-4">
            {visibleNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block font-display text-xl tracking-wide text-[#F2F2ED] hover:text-[#C5FF3D]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-[#23262C] flex flex-col gap-3">
              <Link
                to="/project-inquiry"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C5FF3D] px-5 py-3 text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#070708]"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/join-studio"
                className="inline-flex items-center justify-center rounded-full border border-[#23262C] px-5 py-3 text-xs font-mono uppercase tracking-[0.16em] text-[#F2F2ED]"
              >
                Join the Studio
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#23262C] bg-[#070708]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <VyoraLogo />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5FF3D]/30 bg-[#C5FF3D]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF3D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5FF3D]" />
                  Accepting Projects
                </span>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
                {settings.tagline}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#94969C]">
                {settings.descriptor}
              </p>
              <p className="text-sm text-[#94969C] max-w-sm leading-relaxed">
                {settings.studioName} builds modern &amp; 3D websites, web &amp; mobile applications,
                and cinematic video editing for ambitious brands. EST. {settings.establishedYear}.
              </p>
              <div className="pt-2 text-xs font-mono text-[#94969C] space-y-1">
                {settings.contactEmail ? (
                  <div>
                    <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#C5FF3D]">
                      {settings.contactEmail}
                    </a>
                  </div>
                ) : (
                  <div className="text-[#72757C]">Direct contact configurable via Admin Settings</div>
                )}
                {settings.locationText && <div>{settings.locationText}</div>}
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              {(settings.footerConfig?.columns || []).map((col) => (
                <div key={col.title}>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#94969C] mb-4">
                    {col.title}
                  </h3>
                  <ul className="space-y-2.5 text-sm">
                    {col.links.map((link) => (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          className="text-[#D4D6DC] hover:text-[#C5FF3D] transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#23262C] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#72757C]">
            <div className="font-mono">
              {settings.footerConfig?.copyrightText ||
                `© ${settings.establishedYear} ${settings.studioName}. All rights reserved.`}
            </div>
            <div className="flex items-center gap-6">
              {Object.entries(settings.socialLinks || {}).map(([platform, url]) =>
                url ? (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono uppercase tracking-wider hover:text-[#C5FF3D]"
                  >
                    {platform}
                  </a>
                ) : null,
              )}
              <Link
                to={user ? '/admin/dashboard' : '/admin'}
                className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.16em] text-[#72757C] hover:text-[#C5FF3D] transition-colors"
                title="VYORA Studio Admin Portal"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
