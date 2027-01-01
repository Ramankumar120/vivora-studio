import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Calendar,
  CheckCircle2,
  Clapperboard,
  Code2,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  Rocket,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { apiRequest } from '../../lib/api';

interface PublicProjectItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  coverImageUrl: string | null;
}

const CAPABILITIES = [
  {
    title: 'Modern Websites',
    detail: 'High-converting custom websites & landing pages built fast for desktop and mobile.',
    icon: Code2,
  },
  {
    title: '3D Experiences',
    detail: 'Interactive Three.js & motion flagships that make ambitious brands unforgettable.',
    icon: Box,
  },
  {
    title: 'Web & Mobile Apps',
    detail: 'Full-stack SaaS portals, dashboards & APIs engineered cleanly for scale.',
    icon: Smartphone,
  },
  {
    title: 'Video Editing',
    detail: 'Reels, YouTube edits, SaaS product launches & high-retention motion cuts.',
    icon: Clapperboard,
  },
  {
    title: 'Admin CMS',
    detail: 'Edit headlines, services, projects, pricing & hiring directly without code.',
    icon: Layers,
  },
];

const FALLBACK_SHOWCASE = [
  {
    slug: 'kinetix-spatial-audio-os',
    name: 'AETHER AUDIO',
    category: 'Interactive 3D Site',
    image: '/images/vyora-violet-hero.jpg',
  },
  {
    slug: 'monolith-fintech-terminal',
    name: 'MONOLITH VAULT',
    category: 'Full-Stack App UI',
    image: '/images/vyora-violet-about.jpg',
  },
  {
    slug: 'solaris-brand-launch-film',
    name: 'VYORA REELS',
    category: 'Video & Motion Edit',
    image: '/images/vyora-violet-banner.jpg',
  },
  {
    slug: 'prism-commerce-flagship',
    name: 'PRISM STUDIO',
    category: 'Modern Web + CMS',
    image: '/images/vyora-violet-about.jpg',
  },
];

export const VioletDemoPage: React.FC = () => {
  const { settings } = useStudio();
  const [projects, setProjects] = useState<PublicProjectItem[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    apiRequest<PublicProjectItem[]>('/public/projects?featured=true')
      .then(setProjects)
      .catch(() => setProjects([]));
  }, []);

  const showcaseCards = FALLBACK_SHOWCASE.map((item, idx) => {
    const liveProj = projects[idx];
    return {
      slug: liveProj?.slug || item.slug,
      name: liveProj?.name ? liveProj.name.split('—')[0].trim() : item.name,
      category: liveProj?.category || item.category,
      image: liveProj?.coverImageUrl || item.image,
    };
  });

  return (
    <div className="min-h-screen bg-[#06050B] text-[#F8F7FF] overflow-x-clip selection:bg-[#9B5CFF] selection:text-white">
      {/* TOP FLOATING NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-purple-500/15 bg-[#06050B]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <Link to="/demo" className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B3DFF] to-[#C084FC] font-display text-sm font-bold text-white shadow-[0_0_18px_rgba(155,92,255,0.45)]">
              V
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-wide text-white">
              VYORA <span className="font-normal text-[#C084FC]">STUDIO</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-purple-500/20 bg-[#0F0B1D]/80 px-2 py-1.5">
            <a
              href="#hero"
              className="rounded-full bg-purple-500/25 border border-purple-400/30 px-4 py-1.5 text-xs font-medium text-white"
            >
              Home
            </a>
            <a href="#about" className="px-4 py-1.5 text-xs text-[#A39BB8] hover:text-white transition-colors">
              Studio
            </a>
            <a href="#services" className="px-4 py-1.5 text-xs text-[#A39BB8] hover:text-white transition-colors">
              Services
            </a>
            <a href="#work" className="px-4 py-1.5 text-xs text-[#A39BB8] hover:text-white transition-colors">
              Work
            </a>
            <a href="#pricing" className="px-4 py-1.5 text-xs text-[#A39BB8] hover:text-white transition-colors">
              Pricing
            </a>
            <Link to="/contact" className="px-4 py-1.5 text-xs text-[#A39BB8] hover:text-white transition-colors">
              Contact
            </Link>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/project-inquiry"
              className="inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(147,51,234,0.38)] hover:brightness-110 transition-all"
            >
              Start a Project
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="lg:hidden rounded-xl border border-purple-500/25 bg-[#100C1E] p-2 text-white"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-purple-500/20 bg-[#0B0816] px-4 py-5 space-y-3">
            {['Studio:#about', 'Services:#services', 'Work:#work', 'Pricing:#pricing'].map((item) => {
              const [label, href] = item.split(':');
              return (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm text-[#D8D2EC] hover:text-[#C084FC]"
                >
                  {label}
                </a>
              );
            })}
            <Link
              to="/project-inquiry"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-3 text-xs font-semibold text-white"
            >
              Start a Project <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="relative overflow-hidden pt-10 pb-8 sm:pt-16 sm:pb-12">
        {/* Background Atmospheric Visual */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <img
            src="/images/vyora-violet-hero.jpg"
            alt="VYORA Cosmic Crystal Visual"
            className="h-full w-full object-cover object-center sm:object-right opacity-55 sm:opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06050B] via-[#06050B]/88 sm:via-[#06050B]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06050B] via-transparent to-[#06050B]/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-8 sm:py-16">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8B4FE]">
              <Sparkles className="h-3 w-3 text-[#C084FC]" />
              INDEPENDENT DIGITAL CREATIVE STUDIO · EST. 2026
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold leading-[1.03] tracking-tight text-white">
              TURN IDEAS
              <span className="block">
                INTO{' '}
                <span className="bg-gradient-to-r from-[#A855F7] via-[#C084FC] to-[#E9D5FF] bg-clip-text text-transparent">
                  MOMENTUM
                </span>
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#C4BDD9] max-w-xl leading-relaxed">
              Modern &amp; 3D websites, full-stack web &amp; mobile apps, and high-retention video
              editing built by <strong className="text-white font-semibold">VYORA Studio</strong>{' '}
              to move ambitious brands forward.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(168,85,247,0.45)] hover:brightness-110 transition-all"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/work"
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-purple-400/30 bg-[#120E22]/75 px-7 py-3.5 text-sm font-medium text-[#EFEAFF] backdrop-blur-md hover:border-purple-400/60 transition-colors"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-purple-400/50">
                  <Play className="h-2.5 w-2.5 fill-current text-[#C084FC]" />
                </span>
                Explore Selected Work
              </Link>
            </div>
          </div>

          {/* 4-COLUMN FLOATING GLASS STATS BAR */}
          <div className="mt-12 sm:mt-16 rounded-2xl border border-purple-500/25 bg-[#0F0B1D]/85 backdrop-blur-xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-purple-500/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl border border-purple-400/25 bg-purple-500/10 flex items-center justify-center shrink-0">
                <Rocket className="h-5 w-5 text-[#C084FC]" />
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">03</div>
                <div className="text-xs text-[#A39BB8]">Web · Apps · Video</div>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl border border-purple-400/25 bg-purple-500/10 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5 text-[#C084FC]" />
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">100%</div>
                <div className="text-xs text-[#A39BB8]">Custom Engineered</div>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl border border-purple-400/25 bg-purple-500/10 flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5 text-[#C084FC]" />
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">&lt;24h</div>
                <div className="text-xs text-[#A39BB8]">Project Scoping</div>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl border border-purple-400/25 bg-purple-500/10 flex items-center justify-center shrink-0">
                <Layers className="h-5 w-5 text-[#C084FC]" />
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">2026</div>
                <div className="text-xs text-[#A39BB8]">Est. Creative Studio</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT THE STUDIO SPLIT SECTION */}
      <section id="about" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl border border-purple-500/25 bg-[#0E0B1A] overflow-hidden shadow-[0_0_50px_rgba(139,61,255,0.14)]">
              <img
                src="/images/vyora-violet-about.jpg"
                alt="VYORA Cosmic Horizon Vision"
                className="w-full aspect-[16/10] object-cover"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C084FC]">
              ABOUT THE STUDIO
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
              Ideas With <span className="text-[#B37BFF]">Measurable Impact</span>
            </h2>
            <p className="text-sm sm:text-base text-[#A39BB8] leading-relaxed">
              VYORA Studio blends modern &amp; 3D website design, full-stack application
              engineering, and cinematic video editing under one roof — turning ambitious ideas
              into products clients instantly trust.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                'Modern & Interactive 3D Websites',
                'Full-Stack Web & Mobile Applications',
                'Video Editing, Reels & Launch Motion',
                'Integrated Admin CMS for Effortless Updates',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-[#E4DDF7]">
                  <CheckCircle2 className="h-4 w-4 text-[#A855F7] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-6 py-3 text-xs font-semibold text-white shadow-[0_0_24px_rgba(168,85,247,0.35)] hover:brightness-110 transition-all"
              >
                Learn More <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BUILT FOR MODERN BRANDS (5 CAPABILITY CARDS) */}
      <section id="services" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Built For Modern <span className="text-[#B37BFF]">Digital Growth</span>
          </h2>
          <p className="text-sm text-[#A39BB8] max-w-xl mx-auto">
            Everything your brand needs to launch online — web, apps, and video editing aligned.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-2xl border border-purple-500/20 bg-gradient-to-b from-[#130E24] to-[#0B0815] p-6 space-y-3 hover:border-purple-400/50 transition-colors"
              >
                <div className="h-10 w-10 rounded-xl border border-purple-400/25 bg-purple-500/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-[#C084FC]" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{cap.title}</h3>
                <p className="text-xs text-[#A39BB8] leading-relaxed">{cap.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PROOF, NOT PROMISES (METRIC CHARTS ROW) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-3 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-white">
              Proof, Not
              <span className="block text-[#B37BFF]">Promises</span>
            </h2>
            <p className="text-sm text-[#A39BB8]">
              Real engineering &amp; creative craft built for measurable speed and conversion.
            </p>
          </div>

          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Card 1: Area Curve */}
            <div className="rounded-2xl border border-purple-500/20 bg-[#0F0B1D] p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="font-display text-3xl font-bold text-white">100%</div>
                <div className="text-xs text-[#A39BB8]">Custom Code</div>
              </div>
              <svg viewBox="0 0 120 42" className="w-full h-11 overflow-visible">
                <defs>
                  <linearGradient id="vyoraArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A855F7" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,36 L25,28 L50,31 L78,18 L100,12 L120,4 L120,42 L0,42 Z" fill="url(#vyoraArea)" />
                <path
                  d="M0,36 L25,28 L50,31 L78,18 L100,12 L120,4"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            {/* Card 2: Bar Columns */}
            <div className="rounded-2xl border border-purple-500/20 bg-[#0F0B1D] p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="font-display text-3xl font-bold text-white">&lt;1.2s</div>
                <div className="text-xs text-[#A39BB8]">Target Load</div>
              </div>
              <div className="flex items-end gap-1.5 h-11 pt-2">
                {[38, 52, 44, 68, 60, 84, 100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#6D28D9] to-[#C084FC]"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Card 3: Ring Gauge */}
            <div className="rounded-2xl border border-purple-500/20 bg-[#0F0B1D] p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="font-display text-3xl font-bold text-white">03</div>
                <div className="text-xs text-[#A39BB8]">Core Pillars</div>
              </div>
              <div className="flex justify-center">
                <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
                  <circle cx="24" cy="24" r="18" fill="none" stroke="#231942" strokeWidth="5" />
                  <circle
                    cx="24"
                    cy="24"
                    r="18"
                    fill="none"
                    stroke="#A855F7"
                    strokeWidth="5"
                    strokeDasharray="113"
                    strokeDashoffset="14"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Card 4: Ring Gauge 24/7 */}
            <div className="rounded-2xl border border-purple-500/20 bg-[#0F0B1D] p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="font-display text-3xl font-bold text-white">24/7</div>
                <div className="text-xs text-[#A39BB8]">Studio Support</div>
              </div>
              <div className="flex justify-center">
                <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
                  <circle cx="24" cy="24" r="18" fill="none" stroke="#231942" strokeWidth="5" />
                  <circle
                    cx="24"
                    cy="24"
                    r="18"
                    fill="none"
                    stroke="#C084FC"
                    strokeWidth="5"
                    strokeDasharray="113"
                    strokeDashoffset="6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED WORK + PRICING STRIP */}
      <section id="work" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Selected <span className="text-[#B37BFF]">Work</span>
          </h2>
          <Link to="/work" className="text-xs font-mono uppercase tracking-widest text-[#C084FC] hover:underline">
            Explore Full Portfolio →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {showcaseCards.map((card) => (
            <Link
              key={card.slug + card.name}
              to={`/work/${card.slug}`}
              className="group relative rounded-2xl border border-purple-500/20 bg-[#0F0B1D] overflow-hidden aspect-[4/3] flex flex-col justify-end p-5"
            >
              <img
                src={card.image}
                alt={card.name}
                className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06050B] via-[#06050B]/40 to-transparent" />
              <div className="relative z-10">
                <div className="font-display text-base font-bold text-white group-hover:text-[#D8B4FE] transition-colors">
                  {card.name} —
                </div>
                <div className="text-xs text-[#C4BDD9]">{card.category}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Concise Transparent Pricing Switcher */}
        <div id="pricing" className="rounded-2xl border border-purple-500/25 bg-[#0F0B1D]/90 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C084FC]">
                TRANSPARENT STARTING INVESTMENT
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                Websites, Apps &amp; Video Editing
              </h3>
            </div>
            <div className="inline-flex self-start rounded-full border border-purple-500/25 bg-[#06050B] p-1">
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                  currency === 'INR' ? 'bg-[#8B3DFF] text-white' : 'text-[#A39BB8]'
                }`}
              >
                INR ₹
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                  currency === 'USD' ? 'bg-[#8B3DFF] text-white' : 'text-[#A39BB8]'
                }`}
              >
                USD $
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Modern Website', inr: '₹18,000', usd: '$249', cat: 'Website Development' },
              { title: '3D / Full-Stack + CMS', inr: '₹45,000', usd: '$599', cat: 'Interactive 3D Website' },
              { title: 'Web / Mobile App', inr: '₹85,000+', usd: '$1,199+', cat: 'App Development' },
              { title: 'Video Editing / Reels', inr: '₹8,000', usd: '$119', cat: 'Video Editing' },
            ].map((item) => (
              <Link
                key={item.title}
                to={`/project-inquiry?category=${encodeURIComponent(item.cat)}`}
                className="rounded-xl border border-purple-500/20 bg-[#06050B]/70 p-4 hover:border-purple-400/60 transition-colors flex flex-col justify-between gap-2"
              >
                <div className="text-xs text-[#A39BB8]">{item.title}</div>
                <div className="font-display text-2xl font-bold text-[#C084FC]">
                  {currency === 'INR' ? item.inr : item.usd}
                </div>
                <div className="text-[11px] text-[#E4DDF7] inline-flex items-center gap-1">
                  Start Inquiry <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM COSMIC ECLIPSE CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="relative rounded-2xl border border-purple-500/30 bg-[#0E0B1A] overflow-hidden px-6 sm:px-12 py-12 sm:py-16">
          <img
            src="/images/vyora-violet-banner.jpg"
            alt="Cosmic Violet Horizon"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06050B] via-[#06050B]/80 to-transparent" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 max-w-4xl">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
                Ready To Build <span className="text-[#C084FC]">What&apos;s Next?</span>
              </h2>
              <p className="text-sm sm:text-base text-[#C4BDD9]">
                Share your website, app, or video project goals and get a scoped roadmap within 24 hours.
              </p>
            </div>
            <Link
              to="/project-inquiry"
              className="inline-flex self-start lg:self-auto items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(168,85,247,0.45)] hover:brightness-110 transition-all shrink-0"
            >
              Book a Strategy Call
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <footer className="border-t border-purple-500/15 bg-[#050409] mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <div className="font-display text-lg font-bold text-white">
              VYORA <span className="font-normal text-[#C084FC]">STUDIO</span>
            </div>
            <p className="text-sm text-[#A39BB8] max-w-xs">
              MAKE IDEAS MATTER. Digital creative studio for modern &amp; 3D websites, apps, and
              video production.
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-[#A39BB8]">
              <Link to="/" className="hover:text-[#C084FC]">
                Classic Theme (/)
              </Link>
              <Link to="/admin" className="inline-flex items-center gap-1 hover:text-[#C084FC]">
                <Shield className="h-3.5 w-3.5" /> Admin
              </Link>
            </div>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
            <div className="space-y-2.5">
              <div className="font-semibold text-white">Studio</div>
              <Link to="/about" className="block text-[#A39BB8] hover:text-white">About</Link>
              <Link to="/team" className="block text-[#A39BB8] hover:text-white">Team</Link>
              <Link to="/careers" className="block text-[#A39BB8] hover:text-white">Careers</Link>
            </div>
            <div className="space-y-2.5">
              <div className="font-semibold text-white">Services</div>
              <Link to="/services" className="block text-[#A39BB8] hover:text-white">Modern Websites</Link>
              <Link to="/services" className="block text-[#A39BB8] hover:text-white">3D Experiences</Link>
              <Link to="/services" className="block text-[#A39BB8] hover:text-white">Web &amp; Mobile Apps</Link>
              <Link to="/services" className="block text-[#A39BB8] hover:text-white">Video Editing</Link>
            </div>
            <div className="space-y-2.5">
              <div className="font-semibold text-white">Work</div>
              <Link to="/work" className="block text-[#A39BB8] hover:text-white">Case Studies</Link>
              <Link to="/project-inquiry" className="block text-[#A39BB8] hover:text-white">Start Project</Link>
            </div>
            <div className="space-y-2.5">
              <div className="font-semibold text-white">Contact</div>
              <div className="flex items-center gap-2 text-xs text-[#A39BB8]">
                <Mail className="h-3.5 w-3.5 text-[#C084FC]" />
                <span>{settings.contactEmail || 'Configured via Admin'}</span>
              </div>
              {settings.contactPhone && (
                <div className="flex items-center gap-2 text-xs text-[#A39BB8]">
                  <Phone className="h-3.5 w-3.5 text-[#C084FC]" />
                  <span>{settings.contactPhone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-[#A39BB8]">
                <MapPin className="h-3.5 w-3.5 text-[#C084FC]" />
                <span>{settings.locationText || 'Global / Remote Studio'}</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
