import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Clapperboard,
  Code2,
  Cpu,
  Globe,
  Layers,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { apiRequest } from '../../lib/api';

interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  summary: string;
  inrPrice: string;
  usdPrice: string;
  timeline: string;
  categoryParam: string;
  features: string[];
  highlighted?: boolean;
}

interface ApproachStep {
  step: string;
  title: string;
  duration: string;
  summary: string;
  deliverable: string;
}

interface WhyPillar {
  code: string;
  title: string;
  description: string;
}

interface HomePayload {
  layoutVersion?: string;
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineAccent?: string;
    tagline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaTo: string;
    secondaryCtaLabel: string;
    secondaryCtaTo: string;
    tertiaryCtaLabel?: string;
    tertiaryCtaTo?: string;
    craftPillars?: Array<{ code: string; label: string; title: string }>;
  };
  marquees?: {
    primary: string[];
    secondary: string[];
  };
  intro: {
    label: string;
    heading: string;
    body: string;
  };
  stats: Array<{ label: string; value: string; visible?: boolean }>;
  pricing?: {
    webAndApps: PricingTier[];
    videoAndBrand: PricingTier[];
  };
  approach?: ApproachStep[];
  whyVyora?: WhyPillar[];
  sectionsVisibility: Record<string, boolean>;
  sectionOrder: string[];
  ctaBanner: {
    eyebrow: string;
    heading: string;
    body: string;
    buttonLabel: string;
    buttonTo: string;
  };
}

interface PublicServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  deliverables: string[];
  processSteps?: Array<{ step: string; title: string; detail: string }>;
  startingPrice?: string | number | null;
  currency?: string;
  featured: boolean;
  iconName: string | null;
}

interface PublicProjectItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  techStack: string[];
  coverImageUrl: string | null;
  timelineLabel: string | null;
}

interface PublicTeamItem {
  id: string;
  name: string;
  roleTitle: string;
  department: string | null;
  bio: string;
  skills: string[];
}

const DEFAULT_HOME: HomePayload = {
  layoutVersion: 'v2',
  hero: {
    eyebrow: 'VYORA® · WEBSITES · APPS · VIDEO · EST. 2026',
    headlineLine1: 'We Build Websites, Apps & Visuals',
    headlineLine2: 'That Make Brands',
    headlineAccent: 'Stand Out.',
    tagline: 'MAKE IDEAS MATTER.',
    subheadline:
      'VYORA Studio crafts modern & 3D websites, full-stack web & mobile applications, and high-retention video edits — engineered cleanly so your business looks sharp and converts.',
    primaryCtaLabel: 'Start a Project',
    primaryCtaTo: '/project-inquiry',
    secondaryCtaLabel: 'Explore Our Work',
    secondaryCtaTo: '/work',
    tertiaryCtaLabel: 'Join Our Team',
    tertiaryCtaTo: '/join-studio',
    craftPillars: [
      { code: '01', label: 'WEBSITE DEVELOPMENT', title: 'Modern, 3D & Full-Stack Sites' },
      { code: '02', label: 'APP DEVELOPMENT', title: 'Web Apps, SaaS & Mobile Products' },
      { code: '03', label: 'VIDEO EDITING', title: 'Reels, Launches & Motion Graphics' },
    ],
  },
  marquees: {
    primary: [
      'MODERN WEBSITES',
      '3D INTERACTIVE WEB',
      'WEB & MOBILE APPS',
      'FULL-STACK PLATFORMS',
      'VIDEO EDITING & REELS',
      'MOTION GRAPHICS',
      'UI / UX SYSTEMS',
      'MAKE IDEAS MATTER',
    ],
    secondary: [
      'REACT',
      'TYPESCRIPT',
      'THREE.JS / WEBGL',
      'GSAP MOTION',
      'NESTJS',
      'POSTGRESQL',
      'MOBILE APPS',
      'PREMIERE & AFTER EFFECTS',
    ],
  },
  intro: {
    label: '01 / WHO WE ARE',
    heading: 'One studio uniting web engineering, app development, and cinematic video.',
    body: 'Most founders have to juggle three separate freelancers for their website, app, and launch videos. VYORA Studio brings modern web design, production software engineering, and crisp post-production together under one accountable team.',
  },
  stats: [
    { label: 'Core Studio Pillars', value: '03', visible: true },
    { label: 'Custom Code & Craft', value: '100%', visible: true },
    { label: 'Inquiry Response', value: '<24h', visible: true },
    { label: 'Founded & Active', value: '2026', visible: true },
  ],
  pricing: {
    webAndApps: [
      {
        id: 'starter-web',
        name: 'Modern Business Website',
        summary: 'Fast, responsive brand or business site built to convert visitors into leads.',
        inrPrice: '₹18,000',
        usdPrice: '$249',
        timeline: '7 – 12 Days',
        categoryParam: 'Website Development',
        features: [
          'Custom responsive UI (zero templates)',
          'Mobile-first speed & SEO setup',
          'Lead capture & email notifications',
          'Clean animations & launch support',
        ],
      },
      {
        id: 'flagship-web',
        name: 'Full-Stack / 3D Flagship',
        badge: 'Most Popular',
        highlighted: true,
        summary: 'Interactive 3D or full-stack web platform with an integrated Admin CMS panel.',
        inrPrice: '₹45,000',
        usdPrice: '$599',
        timeline: '2 – 4 Weeks',
        categoryParam: 'Interactive 3D & Flagship Website',
        features: [
          'Bespoke design + Three.js / GSAP motion',
          'Admin dashboard to edit content anytime',
          'PostgreSQL + secure NestJS backend',
          'Deployment, caching & analytics ready',
        ],
      },
      {
        id: 'app-dev',
        name: 'Web or Mobile Application',
        summary: 'Production SaaS dashboard, booking portal, or cross-platform mobile app.',
        inrPrice: '₹85,000+',
        usdPrice: '$1,199+',
        timeline: '4 – 8 Weeks',
        categoryParam: 'App Development',
        features: [
          'Authentication, roles & user dashboards',
          'Custom APIs, database & cloud storage',
          'Scalable architecture for growth',
          'QA testing & post-launch maintenance',
        ],
      },
    ],
    videoAndBrand: [
      {
        id: 'reels-pack',
        name: 'Short-Form Reels Pack',
        summary: 'High-retention vertical edits built for Instagram Reels, YouTube Shorts & ads.',
        inrPrice: '₹8,000',
        usdPrice: '$119',
        timeline: '4 – 6 Videos / 5 Days',
        categoryParam: 'Video Editing',
        features: [
          'Dynamic cuts, pacing & kinetic captions',
          'Sound design, risers & clean audio mix',
          'Color grading tuned for mobile screens',
          'Up to 2 revision rounds included',
        ],
      },
      {
        id: 'launch-film',
        name: 'Product Launch / Promo Video',
        badge: 'Most Popular',
        highlighted: true,
        summary: 'Cinematic 60–90s SaaS demo, app showcase, or brand launch film.',
        inrPrice: '₹24,000',
        usdPrice: '$329',
        timeline: '7 – 10 Days',
        categoryParam: 'Video Editing & Motion Graphics',
        features: [
          'UI screen-mockups & smooth camera moves',
          'Motion graphics & custom typographic beats',
          '4K master export + vertical social cuts',
          'Licensed SFX & background score',
        ],
      },
      {
        id: 'monthly-retainer',
        name: 'Monthly Creative Retainer',
        summary: 'Ongoing video editing, web updates, and design velocity on call.',
        inrPrice: '₹45,000/mo',
        usdPrice: '$599/mo',
        timeline: 'Monthly Priority',
        categoryParam: 'Creative Retainer',
        features: [
          'Weekly video edits + landing page updates',
          'Dedicated creative + dev sprint capacity',
          'Direct WhatsApp / email studio thread',
          'Pause or adjust scope anytime',
        ],
      },
    ],
  },
  approach: [
    {
      step: '01',
      title: 'Discover & Clarify',
      duration: 'Day 1 – 2',
      summary: 'We understand your business, target customers, references, and exact goals — no vague jargon.',
      deliverable: 'Clear Project Brief & Roadmap',
    },
    {
      step: '02',
      title: 'Architect & Wireframe',
      duration: 'Day 3 – 5',
      summary: 'We map user journeys, page structure, database models, or video storyboards before writing code.',
      deliverable: 'Interactive Flow & Tech Spec',
    },
    {
      step: '03',
      title: 'Design & Motion Craft',
      duration: 'Week 1 – 2',
      summary: 'Custom dark/light systems, typography, 3D visuals, and responsive mobile layouts tailored to your brand.',
      deliverable: 'Approved Visual System',
    },
    {
      step: '04',
      title: 'Build, Edit & Test',
      duration: 'Week 2 – 4',
      summary: 'Clean TypeScript engineering, API integration, or timeline post-production tested on real phones & desktops.',
      deliverable: 'Staging Preview & QA Check',
    },
    {
      step: '05',
      title: 'Launch & Support',
      duration: 'Go-Live',
      summary: 'Zero-stress deployment, domain/email wiring, Admin Panel handover, and ongoing technical support.',
      deliverable: 'Live Product + Full Ownership',
    },
  ],
  whyVyora: [
    {
      code: '01',
      title: 'Zero Generic Templates',
      description: 'Every website, app interface, and video cut is crafted from scratch for your specific audience.',
    },
    {
      code: '02',
      title: 'Mobile-First & Speed Focused',
      description: 'No broken boxes or heavy scripts choking phones — smooth layouts across iOS, Android, and desktop.',
    },
    {
      code: '03',
      title: 'Built-In Admin Control',
      description: 'Edit headlines, services, projects, and job openings directly from your VYORA Admin Panel without code.',
    },
    {
      code: '04',
      title: 'Code + Video Under One Roof',
      description: 'Launch your app or website with cohesive promo videos that match the exact look of your product.',
    },
    {
      code: '05',
      title: 'Transparent Milestones & Pricing',
      description: 'Clear starting ranges in INR and USD, honest timelines, and direct founder-level communication.',
    },
  ],
  sectionsVisibility: {
    hero: true,
    intro: true,
    stats: true,
    services: true,
    featuredProjects: true,
    pricing: true,
    approach: true,
    whyVyora: true,
    teamPreview: true,
    ctaBanner: true,
  },
  sectionOrder: [
    'hero',
    'intro',
    'stats',
    'services',
    'featuredProjects',
    'pricing',
    'approach',
    'whyVyora',
    'teamPreview',
    'ctaBanner',
  ],
  ctaBanner: {
    eyebrow: 'READY TO LAUNCH?',
    heading: 'MAKE IDEAS MATTER.',
    body: 'Need a modern or 3D website, a custom web/mobile app, or sharp video editing? Tell us what you want to build and we will reply with a clear scope and quote.',
    buttonLabel: 'Submit Project Inquiry',
    buttonTo: '/project-inquiry',
  },
};

const HERO_DISCIPLINES = [
  {
    id: 'websites',
    code: '01',
    tab: 'Websites',
    title: 'Modern & 3D Websites',
    summary:
      'High-converting company sites, interactive 3D product showcases, and custom CMS platforms engineered for instant clarity.',
    delivery: '7 – 21 Days',
    startingInr: '₹18,000',
    stack: ['React', 'Three.js', 'GSAP', 'Admin CMS'],
    categoryParam: 'Website Development',
    icon: Globe,
  },
  {
    id: 'apps',
    code: '02',
    tab: 'Apps',
    title: 'Web & Mobile Applications',
    summary:
      'Scalable SaaS portals, role-based dashboards, booking systems, and mobile-ready products with real backend databases.',
    delivery: '4 – 8 Weeks',
    startingInr: '₹85,000+',
    stack: ['TypeScript', 'NestJS', 'PostgreSQL', 'Auth & APIs'],
    categoryParam: 'App Development',
    icon: Smartphone,
  },
  {
    id: 'video',
    code: '03',
    tab: 'Video',
    title: 'Video Editing & Motion',
    summary:
      'Retention-driven Instagram Reels, YouTube edits, SaaS walkthroughs, and animated launch promos tailored to your brand.',
    delivery: '3 – 10 Days',
    startingInr: '₹8,000',
    stack: ['Premiere Pro', 'After Effects', '4K Master', 'SFX & Grade'],
    categoryParam: 'Video Editing',
    icon: Clapperboard,
  },
];

export const HomePage: React.FC = () => {
  const { settings } = useStudio();
  const containerRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HomePayload>(DEFAULT_HOME);
  const [services, setServices] = useState<PublicServiceItem[]>([]);
  const [projects, setProjects] = useState<PublicProjectItem[]>([]);
  const [team, setTeam] = useState<PublicTeamItem[]>([]);

  const [heroModeIdx, setHeroModeIdx] = useState(0);
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [pricingTab, setPricingTab] = useState<'webAndApps' | 'videoAndBrand'>('webAndApps');
  const [activeApproachIdx, setActiveApproachIdx] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      apiRequest<{ payload: Partial<HomePayload> }>('/public/pages/home'),
      apiRequest<PublicServiceItem[]>('/public/services'),
      apiRequest<PublicProjectItem[]>('/public/projects?featured=true'),
      apiRequest<PublicTeamItem[]>('/public/team'),
    ]).then(([homeRes, svcRes, projRes, teamRes]) => {
      if (homeRes.status === 'fulfilled' && homeRes.value?.payload) {
        const incoming = homeRes.value.payload;
        const isLegacyV1 = incoming.hero?.headlineLine1 === 'DESIGNING FUTURES' && !incoming.layoutVersion;
        setContent((prev) => ({
          ...prev,
          ...(isLegacyV1 ? {} : incoming),
          hero: isLegacyV1 ? prev.hero : { ...prev.hero, ...(incoming.hero || {}) },
          intro: isLegacyV1 ? prev.intro : { ...prev.intro, ...(incoming.intro || {}) },
          stats: isLegacyV1 ? prev.stats : incoming.stats?.length ? incoming.stats : prev.stats,
          pricing: { ...prev.pricing!, ...(incoming.pricing || {}) },
          approach: incoming.approach?.length ? incoming.approach : prev.approach,
          whyVyora: incoming.whyVyora?.length ? incoming.whyVyora : prev.whyVyora,
          marquees: incoming.marquees || prev.marquees,
          sectionsVisibility: {
            ...prev.sectionsVisibility,
            ...(incoming.sectionsVisibility || {}),
          },
          ctaBanner: isLegacyV1 ? prev.ctaBanner : { ...prev.ctaBanner, ...(incoming.ctaBanner || {}) },
        }));
      }
      if (svcRes.status === 'fulfilled') setServices(svcRes.value);
      if (projRes.status === 'fulfilled') setProjects(projRes.value);
      if (teamRes.status === 'fulfilled') setTeam(teamRes.value);
    });
  }, []);

  // Lightweight hero-only transform animation without any ScrollTrigger pinning or height locks
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.vyora-hero-reveal', {
        y: 18,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const activeService = useMemo(
    () => services[activeServiceIdx] || services[0] || null,
    [services, activeServiceIdx],
  );

  const iconForService = (iconName: string | null) => {
    switch (iconName) {
      case 'Box':
        return <Box className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Cpu':
        return <Cpu className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Layers':
        return <Layers className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Code2':
        return <Code2 className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Video':
      case 'Clapperboard':
        return <Clapperboard className="h-5 w-5 text-[#C5FF3D]" />;
      default:
        return <Sparkles className="h-5 w-5 text-[#C5FF3D]" />;
    }
  };

  const vis = content.sectionsVisibility || DEFAULT_HOME.sectionsVisibility;
  const marqueePrimary = content.marquees?.primary || DEFAULT_HOME.marquees!.primary;
  const pricingTiers =
    pricingTab === 'webAndApps'
      ? content.pricing?.webAndApps || DEFAULT_HOME.pricing!.webAndApps
      : content.pricing?.videoAndBrand || DEFAULT_HOME.pricing!.videoAndBrand;
  const approachSteps = content.approach || DEFAULT_HOME.approach!;
  const whyPillars = content.whyVyora || DEFAULT_HOME.whyVyora!;
  const activeHeroDisc = HERO_DISCIPLINES[heroModeIdx] || HERO_DISCIPLINES[0];
  const HeroDiscIcon = activeHeroDisc.icon;

  return (
    <div ref={containerRef} className="vyora-grid-bg overflow-x-clip">
      {/* ASYMMETRIC VYORA COMMAND HERO */}
      {vis.hero !== false && (
        <section className="relative vyora-spotlight border-b border-[#1E2229]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-14 sm:pt-20 sm:pb-20">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-start">
              {/* Left 7 Cols: Bold Left-Aligned VYORA Identity + Clear Scope */}
              <div className="lg:col-span-7 space-y-6">
                <div className="vyora-hero-reveal inline-flex items-center gap-2.5 rounded border border-[#262B34] bg-[#0D0F12] px-3.5 py-1.5">
                  <Terminal className="h-3.5 w-3.5 text-[#C5FF3D]" />
                  <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                    {content.hero.eyebrow}
                  </span>
                </div>

                <h1 className="vyora-hero-reveal font-display text-4xl sm:text-6xl xl:text-[4.35rem] font-bold leading-[1.01] tracking-[-0.035em] text-[#F2F2ED]">
                  {content.hero.headlineLine1}
                  <span className="block mt-1">
                    {content.hero.headlineLine2}{' '}
                    <span className="text-[#C5FF3D]">
                      {content.hero.headlineAccent || 'Stand Out.'}
                    </span>
                  </span>
                </h1>

                <p className="vyora-hero-reveal text-base sm:text-lg text-[#94969C] max-w-xl leading-relaxed">
                  {content.hero.subheadline}
                </p>

                <div className="vyora-hero-reveal flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    to={content.hero.primaryCtaTo || '/project-inquiry'}
                    className="vyora-btn-primary px-6 py-3.5 text-xs"
                  >
                    {content.hero.primaryCtaLabel}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={content.hero.secondaryCtaTo || '/work'}
                    className="vyora-btn-secondary px-6 py-3.5 text-xs"
                  >
                    {content.hero.secondaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={content.hero.tertiaryCtaTo || '/join-studio'}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#94969C] hover:text-[#C5FF3D] transition-colors"
                  >
                    {content.hero.tertiaryCtaLabel || 'Join Our Team'}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#C5FF3D]" />
                  </Link>
                </div>

                <div className="vyora-hero-reveal pt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6D727C]">
                  {settings.descriptor} · {content.hero.tagline || settings.tagline}
                </div>
              </div>

              {/* Right 5 Cols: Interactive Studio Capability Matrix (Responsive, Zero Clipping) */}
              <div className="lg:col-span-5 vyora-hero-reveal">
                <div className="rounded-lg border border-[#262B34] bg-[#0D0F12] overflow-hidden shadow-2xl">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between border-b border-[#1E2229] bg-[#08090B] px-4 py-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#94969C]">
                      STUDIO CAPABILITY MATRIX
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#C5FF3D]">
                      <span className="h-1.5 w-1.5 rounded-sm bg-[#C5FF3D]" />
                      LIVE SCOPE
                    </span>
                  </div>

                  {/* Interactive Architectural Switcher */}
                  <div className="grid grid-cols-3 border-b border-[#1E2229] bg-[#0A0B0E]">
                    {HERO_DISCIPLINES.map((disc, idx) => (
                      <button
                        key={disc.id}
                        type="button"
                        onClick={() => setHeroModeIdx(idx)}
                        className={`px-3 py-3 text-left font-mono text-[11px] uppercase tracking-wider transition-colors border-r last:border-r-0 border-[#1E2229] ${
                          idx === heroModeIdx
                            ? 'bg-[#131710] text-[#C5FF3D] border-b-2 border-b-[#C5FF3D]'
                            : 'text-[#94969C] hover:text-[#F2F2ED]'
                        }`}
                      >
                        <div className="text-[9px] opacity-70">{disc.code}</div>
                        <div className="font-semibold truncate">{disc.tab}</div>
                      </button>
                    ))}
                  </div>

                  {/* Active Mode Preview Body */}
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                          DISCIPLINE {activeHeroDisc.code}
                        </div>
                        <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F2F2ED]">
                          {activeHeroDisc.title}
                        </h2>
                      </div>
                      <div className="h-10 w-10 rounded border border-[#262B34] bg-[#060607] flex items-center justify-center shrink-0">
                        <HeroDiscIcon className="h-5 w-5 text-[#C5FF3D]" />
                      </div>
                    </div>

                    <p className="text-sm text-[#B7BAC2] leading-relaxed">
                      {activeHeroDisc.summary}
                    </p>

                    <div className="grid grid-cols-2 gap-3 border-y border-[#1E2229] py-3.5">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#72757C]">
                          Starting From
                        </div>
                        <div className="mt-0.5 font-display text-lg font-bold text-[#C5FF3D]">
                          {activeHeroDisc.startingInr}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#72757C]">
                          Typical Turnaround
                        </div>
                        <div className="mt-0.5 font-display text-lg font-semibold text-[#F2F2ED]">
                          {activeHeroDisc.delivery}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeHeroDisc.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-[#262B34] bg-[#060607] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#D4D6DC]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/project-inquiry?category=${encodeURIComponent(activeHeroDisc.categoryParam)}`}
                      className="vyora-btn-secondary w-full px-4 py-3 text-xs justify-between"
                    >
                      <span>Scope {activeHeroDisc.tab} Project</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C5FF3D]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SINGLE CRISP ARCHITECTURAL MARQUEE TICKER */}
      <section
        aria-label="Studio Disciplines"
        className="vyora-marquee-wrapper border-b border-[#1E2229] bg-[#0A0B0E] py-3.5 overflow-hidden select-none"
      >
        <div className="vyora-marquee-track items-center">
          {[...marqueePrimary, ...marqueePrimary].map((item, idx) => (
            <span
              key={`m1-${idx}`}
              className="inline-flex items-center gap-4 px-4 font-mono text-xs uppercase tracking-[0.22em] text-[#D4D6DC]"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 bg-[#C5FF3D]" />
            </span>
          ))}
        </div>
      </section>

      {/* 01 / WHO WE ARE + ARCHITECTURAL STATS BENTO */}
      {vis.intro !== false && (
        <section className="border-b border-[#1E2229] bg-[#060607]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-2">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                {content.intro.label}
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#72757C]">
                Architecture · Design · Motion
              </div>
            </div>
            <div className="lg:col-span-8 space-y-8">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#F2F2ED]">
                {content.intro.heading}
              </h2>
              <p className="text-base sm:text-lg text-[#94969C] leading-relaxed max-w-2xl">
                {content.intro.body}
              </p>

              {vis.stats !== false && content.stats?.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#1E2229] bg-[#0D0F12] divide-y sm:divide-y-0 sm:divide-x divide-[#1E2229]">
                  {content.stats
                    .filter((s) => s.visible !== false)
                    .map((stat) => (
                      <div key={stat.label} className="p-5">
                        <div className="font-display text-2xl sm:text-3xl font-bold text-[#C5FF3D]">
                          {stat.value}
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#94969C]">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 02 / WHAT WE DO — LEFT-RAIL BLUEPRINT INSPECTOR */}
      {vis.services !== false && (
        <section className="border-b border-[#1E2229] bg-[#0A0B0E]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E2229] pb-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  02 / CORE CAPABILITIES
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
                  Services Built for Clarity
                </h2>
              </div>
              <Link
                to="/services"
                className="vyora-btn-secondary px-5 py-2.5 text-[11px] self-start sm:self-auto"
              >
                Full Services Catalog <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {services.length > 0 && activeService ? (
              <div className="grid lg:grid-cols-12 border border-[#1E2229] bg-[#0D0F12]">
                {/* Left Service Index Rail */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#1E2229] divide-y divide-[#1E2229]">
                  {services.map((svc, idx) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setActiveServiceIdx(idx)}
                      className={`w-full text-left p-5 transition-colors flex items-start justify-between gap-3 ${
                        idx === activeServiceIdx
                          ? 'bg-[#14180F] border-l-2 border-l-[#C5FF3D]'
                          : 'hover:bg-[#121419]'
                      }`}
                    >
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                          0{idx + 1} / SERVICE
                        </div>
                        <div className="mt-1 font-display text-base sm:text-lg font-semibold text-[#F2F2ED]">
                          {svc.title}
                        </div>
                        {svc.subtitle && (
                          <div className="mt-1 text-xs text-[#94969C] line-clamp-1">
                            {svc.subtitle}
                          </div>
                        )}
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 mt-1 transition-transform ${
                          idx === activeServiceIdx ? 'text-[#C5FF3D] translate-x-0.5' : 'text-[#555A63]'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Right Blueprint Details */}
                <div className="lg:col-span-8 p-6 sm:p-10 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded border border-[#262B34] bg-[#060607] flex items-center justify-center">
                        {iconForService(activeService.iconName)}
                      </div>
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2ED]">
                          {activeService.title}
                        </h3>
                        {activeService.subtitle && (
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#C5FF3D]">
                            {activeService.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#D4D6DC] leading-relaxed">
                    {activeService.description}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded border border-[#1E2229] bg-[#060607] p-5 space-y-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                        Included Deliverables
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#D4D6DC]">
                        {activeService.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[#C5FF3D] shrink-0 mt-0.5" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded border border-[#1E2229] bg-[#060607] p-5 space-y-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                        Delivery Workflow
                      </div>
                      <div className="space-y-2.5">
                        {(activeService.processSteps || []).slice(0, 3).map((st) => (
                          <div key={st.step} className="border-l border-[#262B34] pl-3">
                            <div className="font-mono text-[11px] text-[#C5FF3D]">
                              {st.step} · {st.title}
                            </div>
                            <div className="text-xs text-[#94969C] mt-0.5">{st.detail}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <Link
                      to={`/project-inquiry?category=${encodeURIComponent(activeService.title)}`}
                      className="vyora-btn-primary px-6 py-3 text-xs"
                    >
                      Request Quote <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/services"
                      className="vyora-btn-secondary px-6 py-3 text-xs"
                    >
                      Compare All Services
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* 03 / SELECTED WORK */}
      {vis.featuredProjects !== false && (
        <section className="border-b border-[#1E2229] bg-[#060607]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E2229] pb-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  03 / SELECTED WORK
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
                  Case Studies &amp; Studio Builds
                </h2>
              </div>
              <Link
                to="/work"
                className="vyora-btn-secondary px-5 py-2.5 text-[11px] self-start sm:self-auto"
              >
                Explore Portfolio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="rounded border border-[#1E2229] bg-[#0D0F12] p-8 text-sm text-[#94969C]">
                Featured case studies can be published anytime from the VYORA Admin Panel.
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {projects.slice(0, 3).map((project, idx) => (
                  <Link
                    key={project.id}
                    to={`/work/${project.slug}`}
                    className="group rounded-lg border border-[#1E2229] bg-[#0D0F12] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#C5FF3D]"
                  >
                    <div className="aspect-[16/10] bg-gradient-to-br from-[#161920] via-[#0D0F12] to-[#060607] relative overflow-hidden p-5 flex flex-col justify-between border-b border-[#1E2229]">
                      {project.coverImageUrl ? (
                        <img
                          src={project.coverImageUrl}
                          alt={project.name}
                          className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="absolute inset-0 vyora-noise opacity-70" />
                      )}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="rounded border border-[#262B34] bg-[#060607]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C5FF3D]">
                          {project.category}
                        </span>
                        <span className="font-mono text-xs text-[#94969C]">0{idx + 1}</span>
                      </div>
                      <div className="relative z-10 font-mono text-[11px] uppercase tracking-widest text-[#94969C]">
                        {project.timelineLabel || 'Flagship Release'}
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      <h3 className="font-display text-xl font-semibold text-[#F2F2ED] group-hover:text-[#C5FF3D] transition-colors">
                        {project.name}
                      </h3>
                      <p className="text-sm text-[#94969C] line-clamp-2">{project.summary}</p>
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[#1E2229] bg-[#060607] px-2 py-0.5 font-mono text-[10px] text-[#94969C]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 04 / TRANSPARENT PRICING LEDGER */}
      {vis.pricing !== false && (
        <section className="border-b border-[#1E2229] bg-[#0A0B0E]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1E2229] pb-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  04 / PROJECT INVESTMENT
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
                  Transparent Starting Plans
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#94969C] max-w-xl">
                  Switch between Websites &amp; Apps or Video Editing, and view rates in INR or USD.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded border border-[#262B34] bg-[#0D0F12] p-1">
                  <button
                    type="button"
                    onClick={() => setPricingTab('webAndApps')}
                    className={`rounded-sm px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      pricingTab === 'webAndApps'
                        ? 'bg-[#C5FF3D] text-[#060607] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    Websites &amp; Apps
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingTab('videoAndBrand')}
                    className={`rounded-sm px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      pricingTab === 'videoAndBrand'
                        ? 'bg-[#C5FF3D] text-[#060607] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    Video &amp; Retainers
                  </button>
                </div>

                <div className="inline-flex rounded border border-[#262B34] bg-[#0D0F12] p-1">
                  <button
                    type="button"
                    onClick={() => setCurrency('INR')}
                    className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      currency === 'INR'
                        ? 'bg-[#F2F2ED] text-[#060607] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    INR ₹
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      currency === 'USD'
                        ? 'bg-[#F2F2ED] text-[#060607] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    USD $
                  </button>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {pricingTiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-lg border p-6 sm:p-8 flex flex-col justify-between transition-colors ${
                    tier.highlighted
                      ? 'border-[#C5FF3D] bg-[#0F130B] border-t-4 border-t-[#C5FF3D]'
                      : 'border-[#1E2229] bg-[#0D0F12]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#94969C]">
                        {tier.timeline}
                      </span>
                      {tier.badge && (
                        <span className="rounded-sm bg-[#C5FF3D] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#060607]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold text-[#F2F2ED]">
                      {tier.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#94969C] leading-relaxed">{tier.summary}</p>

                    <div className="mt-6 pb-6 border-b border-[#1E2229]">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#94969C]">
                        Starting From
                      </div>
                      <div className="mt-1 font-display text-4xl font-bold text-[#C5FF3D]">
                        {currency === 'INR' ? tier.inrPrice : tier.usdPrice}
                      </div>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm text-[#D4D6DC]">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#C5FF3D] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link
                      to={`/project-inquiry?category=${encodeURIComponent(tier.categoryParam)}&tier=${encodeURIComponent(tier.name)}`}
                      className={`w-full py-3.5 text-xs ${
                        tier.highlighted ? 'vyora-btn-primary' : 'vyora-btn-secondary'
                      }`}
                    >
                      Select &amp; Inquire
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 05 / HOW WE WORK (5-STEP ARCHITECTURAL RAIL) */}
      {vis.approach !== false && approachSteps.length > 0 && (
        <section className="border-b border-[#1E2229] bg-[#060607]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="max-w-3xl space-y-2">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                05 / EXECUTION TIMELINE
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                How We Deliver From Brief to Launch
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 border border-[#1E2229] divide-y sm:divide-y-0 sm:divide-x divide-[#1E2229] bg-[#0D0F12]">
              {approachSteps.map((step, idx) => (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`p-5 text-left transition-colors ${
                    idx === activeApproachIdx
                      ? 'bg-[#14180F] border-b-2 border-b-[#C5FF3D]'
                      : 'hover:bg-[#12151A]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#C5FF3D]">{step.step}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#72757C]">
                      {step.duration}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-base font-semibold text-[#F2F2ED]">
                    {step.title}
                  </div>
                </button>
              ))}
            </div>

            {approachSteps[activeApproachIdx] && (
              <div className="rounded-lg border border-[#1E2229] bg-[#0D0F12] p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
                    PHASE {approachSteps[activeApproachIdx].step} ·{' '}
                    {approachSteps[activeApproachIdx].duration}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F2F2ED]">
                    {approachSteps[activeApproachIdx].title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#D4D6DC] leading-relaxed">
                    {approachSteps[activeApproachIdx].summary}
                  </p>
                </div>
                <div className="lg:col-span-4 rounded border border-[#1E2229] bg-[#060607] p-5 space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#94969C]">
                    Output Milestone
                  </div>
                  <div className="font-display text-lg font-semibold text-[#C5FF3D]">
                    {approachSteps[activeApproachIdx].deliverable}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 06 / WHY VYORA STUDIO */}
      {vis.whyVyora !== false && whyPillars.length > 0 && (
        <section className="border-b border-[#1E2229] bg-[#0A0B0E]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="max-w-3xl space-y-2">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                06 / STUDIO ADVANTAGE
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                Built Like an Engineering Team
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 border border-[#1E2229] divide-y sm:divide-y-0 sm:divide-x divide-[#1E2229] bg-[#0D0F12]">
              {whyPillars.map((pillar) => (
                <div key={pillar.code} className="p-6 space-y-3">
                  <div className="font-mono text-xs text-[#C5FF3D]">{pillar.code}</div>
                  <h3 className="font-display text-lg font-semibold text-[#F2F2ED]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#94969C] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 07 / TEAM PREVIEW */}
      {vis.teamPreview !== false && team.length > 0 && (
        <section className="border-b border-[#1E2229] bg-[#060607]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E2229] pb-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  07 / STUDIO COLLECTIVE
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
                  People Behind the Craft
                </h2>
              </div>
              <Link
                to="/team"
                className="vyora-btn-secondary px-5 py-2.5 text-[11px] self-start sm:self-auto"
              >
                Meet the Team <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {team.slice(0, 3).map((member) => (
                <div
                  key={member.id}
                  className="rounded-lg border border-[#1E2229] bg-[#0D0F12] p-6 space-y-3"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                    {member.department || 'VYORA Practice'}
                  </div>
                  <h3 className="font-display text-xl font-semibold">{member.name}</h3>
                  <div className="text-xs font-mono text-[#94969C]">{member.roleTitle}</div>
                  <p className="text-sm text-[#94969C] leading-relaxed">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 08 / FINAL ARCHITECTURAL CTA */}
      {vis.ctaBanner !== false && (
        <section>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="rounded-lg border border-[#C5FF3D]/40 bg-gradient-to-br from-[#12160C] via-[#0D0F12] to-[#060607] p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="font-mono text-xs uppercase tracking-[0.24em] text-[#C5FF3D]">
                  {content.ctaBanner.eyebrow}
                </div>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                  {content.ctaBanner.heading}
                </h2>
                <p className="text-[#94969C] text-sm sm:text-lg leading-relaxed">
                  {content.ctaBanner.body}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full lg:w-auto">
                <Link
                  to={content.ctaBanner.buttonTo || '/project-inquiry'}
                  className="vyora-btn-primary px-7 py-4 text-xs"
                >
                  {content.ctaBanner.buttonLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="vyora-btn-secondary px-7 py-4 text-xs"
                >
                  Contact Studio
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
