import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
  Zap,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { apiRequest } from '../../lib/api';

gsap.registerPlugin(ScrollTrigger);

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

const CORE_PILLARS = [
  {
    id: 'websites',
    badge: 'PRIMARY FOCUS',
    title: 'Website Development',
    subtitle: 'Modern, Responsive & 3D Websites',
    description:
      'High-converting landing pages, agency/company sites, interactive 3D showcases, and full CMS platforms engineered with React, Vite, GSAP, and Three.js.',
    highlights: ['Business & Portfolio Sites', 'Interactive 3D & WebGL', 'Custom Admin CMS'],
    icon: Globe,
    inquiryCategory: 'Website Development',
  },
  {
    id: 'apps',
    badge: 'PRIMARY FOCUS',
    title: 'App Development',
    subtitle: 'Full-Stack Web & Mobile Applications',
    description:
      'Production-ready web apps, client portals, SaaS dashboards, and mobile experiences backed by NestJS, PostgreSQL, secure auth, and scalable APIs.',
    highlights: ['SaaS & Dashboards', 'Role-Based Auth & APIs', 'Mobile & Responsive UX'],
    icon: Smartphone,
    inquiryCategory: 'App Development',
  },
  {
    id: 'video',
    badge: 'CREATIVE MEDIA',
    title: 'Video Editing & Motion',
    subtitle: 'Reels, Product Films & Brand Visuals',
    description:
      'Clean, retention-focused video editing for Instagram Reels, YouTube, product launches, app walkthroughs, and animated brand promos.',
    highlights: ['Reels & Shorts Editing', 'SaaS & App Promo Videos', 'Motion Typography & SFX'],
    icon: Clapperboard,
    inquiryCategory: 'Video Editing',
  },
];

export const HomePage: React.FC = () => {
  const { settings } = useStudio();
  const containerRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HomePayload>(DEFAULT_HOME);
  const [services, setServices] = useState<PublicServiceItem[]>([]);
  const [projects, setProjects] = useState<PublicProjectItem[]>([]);
  const [team, setTeam] = useState<PublicTeamItem[]>([]);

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
        // Preserve owner custom edits while upgrading legacy v1 unedited hero automatically
        const isLegacyV1 = incoming.hero?.headlineLine1 === 'DESIGNING FUTURES' && !incoming.layoutVersion;
        setContent((prev) => ({
          ...prev,
          ...(isLegacyV1 ? {} : incoming),
          hero: isLegacyV1
            ? prev.hero
            : { ...prev.hero, ...(incoming.hero || {}) },
          intro: isLegacyV1
            ? prev.intro
            : { ...prev.intro, ...(incoming.intro || {}) },
          stats: isLegacyV1
            ? prev.stats
            : incoming.stats?.length
              ? incoming.stats
              : prev.stats,
          pricing: { ...prev.pricing!, ...(incoming.pricing || {}) },
          approach: incoming.approach?.length ? incoming.approach : prev.approach,
          whyVyora: incoming.whyVyora?.length ? incoming.whyVyora : prev.whyVyora,
          marquees: incoming.marquees || prev.marquees,
          sectionsVisibility: {
            ...prev.sectionsVisibility,
            ...(incoming.sectionsVisibility || {}),
          },
          ctaBanner: isLegacyV1
            ? prev.ctaBanner
            : { ...prev.ctaBanner, ...(incoming.ctaBanner || {}) },
        }));
      }
      if (svcRes.status === 'fulfilled') setServices(svcRes.value);
      if (projRes.status === 'fulfilled') setProjects(projRes.value);
      if (teamRes.status === 'fulfilled') setTeam(teamRes.value);
    });
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.vyora-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.vyora-scroll-section').forEach((section) => {
        gsap.from(section, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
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
  const marqueeSecondary = content.marquees?.secondary || DEFAULT_HOME.marquees!.secondary;
  const pricingTiers =
    pricingTab === 'webAndApps'
      ? content.pricing?.webAndApps || DEFAULT_HOME.pricing!.webAndApps
      : content.pricing?.videoAndBrand || DEFAULT_HOME.pricing!.videoAndBrand;
  const approachSteps = content.approach || DEFAULT_HOME.approach!;
  const whyPillars = content.whyVyora || DEFAULT_HOME.whyVyora!;
  const craftPillars = content.hero.craftPillars || DEFAULT_HOME.hero.craftPillars!;

  return (
    <div ref={containerRef} className="vyora-grid-bg overflow-x-hidden">
      {/* HERO SECTION — CENTERED, CLEAN, ZERO CLIPPING ON MOBILE */}
      {vis.hero !== false && (
        <section className="relative vyora-radial-glow border-b border-[#23262C]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-16 sm:pt-24 sm:pb-20 flex flex-col items-center text-center">
            <div className="vyora-hero-reveal inline-flex items-center gap-2.5 rounded-full border border-[#23262C] bg-[#101113]/90 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#C5FF3D] animate-pulse" />
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                {content.hero.eyebrow}
              </span>
            </div>

            <h1 className="vyora-hero-reveal mt-7 font-display text-4xl sm:text-6xl lg:text-[4.6rem] font-bold leading-[1.04] tracking-[-0.03em] text-[#F2F2ED] max-w-4xl">
              {content.hero.headlineLine1}{' '}
              <span className="block sm:inline">
                {content.hero.headlineLine2}{' '}
                <span className="font-serif italic font-normal text-[#C5FF3D]">
                  {content.hero.headlineAccent || 'Stand Out.'}
                </span>
              </span>
            </h1>

            <p className="vyora-hero-reveal mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-[#D4D6DC]/80">
              {settings.descriptor} · {content.hero.tagline || settings.tagline}
            </p>

            <p className="vyora-hero-reveal mt-5 text-base sm:text-lg text-[#94969C] max-w-2xl leading-relaxed">
              {content.hero.subheadline}
            </p>

            <div className="vyora-hero-reveal mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Link
                to={content.hero.primaryCtaTo || '/project-inquiry'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#C5FF3D] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_28px_rgba(197,255,61,0.3)]"
              >
                {content.hero.primaryCtaLabel}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to={content.hero.secondaryCtaTo || '/work'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full border border-[#23262C] bg-[#101113] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D] hover:text-[#C5FF3D] transition-colors"
              >
                {content.hero.secondaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={content.hero.tertiaryCtaTo || '/join-studio'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#23262C]/80 bg-[#0B0C0E] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#94969C] hover:border-[#C5FF3D]/60 hover:text-[#F2F2ED] transition-colors"
              >
                {content.hero.tertiaryCtaLabel || 'Join Our Team'}
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C5FF3D]" />
              </Link>
            </div>

            {/* Bottom 3-Column Primary Craft Strip */}
            <div className="vyora-hero-reveal mt-14 w-full grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#23262C] pt-8 text-left">
              {craftPillars.map((pillar) => (
                <div
                  key={pillar.code}
                  className="rounded-2xl border border-[#23262C]/90 bg-[#101113]/70 px-5 py-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                      {pillar.code} · {pillar.label}
                    </div>
                    <div className="mt-1 font-display text-sm sm:text-base font-semibold text-[#F2F2ED]">
                      {pillar.title}
                    </div>
                  </div>
                  <Zap className="h-4 w-4 text-[#C5FF3D]/70 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* DUAL MARQUEE STRIP */}
      <section
        aria-label="Studio Disciplines and Stack"
        className="vyora-marquee-wrapper border-b border-[#23262C] bg-[#0B0C0E]/90 py-5 space-y-3 overflow-hidden select-none"
      >
        <div className="vyora-marquee-track items-center">
          {[...marqueePrimary, ...marqueePrimary].map((item, idx) => (
            <span
              key={`m1-${idx}`}
              className="inline-flex items-center gap-5 px-5 font-display text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-[#F2F2ED]/85"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5FF3D]" />
            </span>
          ))}
        </div>
        <div className="vyora-marquee-track-reverse items-center">
          {[...marqueeSecondary, ...marqueeSecondary].map((item, idx) => (
            <span
              key={`m2-${idx}`}
              className="inline-flex items-center gap-5 px-5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#94969C]"
            >
              <span>{item}</span>
              <span className="text-[#C5FF3D]/50">/</span>
            </span>
          ))}
        </div>
      </section>

      {/* 01 / WHO WE ARE + STATS */}
      {vis.intro !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#070708]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                {content.intro.label}
              </span>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#72757C]">
                Built for Clarity &amp; Velocity
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#F2F2ED]">
                {content.intro.heading}
              </h2>
              <p className="text-base sm:text-lg text-[#94969C] leading-relaxed max-w-2xl">
                {content.intro.body}
              </p>

              {vis.stats !== false && content.stats?.length > 0 && (
                <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-[#23262C]">
                  {content.stats
                    .filter((s) => s.visible !== false)
                    .map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-[#23262C]/80 bg-[#101113]/60 p-4"
                      >
                        <div className="font-display text-2xl sm:text-4xl font-bold text-[#C5FF3D]">
                          {stat.value}
                        </div>
                        <div className="mt-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#94969C]">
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

      {/* 02 / WHAT WE DO — CORE FOCUS + INTERACTIVE SERVICE BREAKDOWN */}
      {vis.services !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#0B0C0E]/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  02 / WHAT WE BUILD &amp; PRODUCE
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Focused Services, Clear Outcomes
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF3D] hover:underline"
              >
                All Services &amp; Scope <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* 3 Clear Pillars */}
            <div className="grid md:grid-cols-3 gap-6">
              {CORE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.id}
                    className="group rounded-3xl border border-[#23262C] bg-[#101113] p-6 sm:p-8 flex flex-col justify-between transition-all hover:border-[#C5FF3D]/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="h-11 w-11 rounded-2xl border border-[#23262C] bg-[#070708] flex items-center justify-center">
                          <Icon className="h-5 w-5 text-[#C5FF3D]" />
                        </div>
                        <span className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF3D]">
                          {pillar.badge}
                        </span>
                      </div>
                      <h3 className="mt-6 font-display text-2xl font-bold text-[#F2F2ED]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#94969C]">
                        {pillar.subtitle}
                      </p>
                      <p className="mt-4 text-sm text-[#D4D6DC]/85 leading-relaxed">
                        {pillar.description}
                      </p>
                      <ul className="mt-5 space-y-2">
                        {pillar.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-xs text-[#94969C]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#C5FF3D] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 pt-5 border-t border-[#23262C]">
                      <Link
                        to={`/project-inquiry?category=${encodeURIComponent(pillar.inquiryCategory)}`}
                        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#C5FF3D] group-hover:underline"
                      >
                        Request Quote <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive CMS Services Inspector */}
            {services.length > 0 && activeService && (
              <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23262C] pb-5">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C5FF3D]">
                      INTERACTIVE SERVICE INSPECTOR
                    </div>
                    <p className="text-xs text-[#94969C] mt-1">
                      Select any studio capability to preview deliverables &amp; execution flow.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {services.map((svc, idx) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setActiveServiceIdx(idx)}
                        className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-all ${
                          idx === activeServiceIdx
                            ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                            : 'border border-[#23262C] bg-[#070708] text-[#94969C] hover:text-[#F2F2ED]'
                        }`}
                      >
                        0{idx + 1}. {svc.title.split('&')[0].trim()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl border border-[#23262C] bg-[#070708] flex items-center justify-center">
                        {iconForService(activeService.iconName)}
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#F2F2ED]">
                          {activeService.title}
                        </h3>
                        {activeService.subtitle && (
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#C5FF3D]">
                            {activeService.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#D4D6DC] leading-relaxed">
                      {activeService.description}
                    </p>
                    <div className="pt-2 flex flex-wrap gap-3">
                      <Link
                        to={`/project-inquiry?category=${encodeURIComponent(activeService.title)}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#070708]"
                      >
                        Start With This Service <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to="/services"
                        className="inline-flex items-center gap-2 rounded-full border border-[#23262C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#F2F2ED] hover:border-[#C5FF3D]"
                      >
                        Full Details
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-5 space-y-3">
                      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                        Key Deliverables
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

                    <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-5 space-y-3">
                      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                        Execution Steps
                      </div>
                      <div className="space-y-2.5">
                        {(activeService.processSteps || []).slice(0, 3).map((st) => (
                          <div key={st.step} className="border-l border-[#23262C] pl-3">
                            <div className="font-mono text-[11px] text-[#C5FF3D]">
                              {st.step} · {st.title}
                            </div>
                            <div className="text-xs text-[#94969C] mt-0.5">{st.detail}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 03 / SELECTED WORK */}
      {vis.featuredProjects !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#070708]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  03 / SELECTED WORK
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Case Studies &amp; Builds
                </h2>
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF3D] hover:underline"
              >
                Explore All Work <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
                Featured case studies can be published anytime from the VYORA Admin Panel.
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {projects.slice(0, 3).map((project, idx) => (
                  <Link
                    key={project.id}
                    to={`/work/${project.slug}`}
                    className="group rounded-2xl border border-[#23262C] bg-[#101113] overflow-hidden flex flex-col justify-between transition-all hover:border-[#C5FF3D]/70 hover:-translate-y-1"
                  >
                    <div className="aspect-[16/10] bg-gradient-to-br from-[#181B20] via-[#101113] to-[#070708] relative overflow-hidden p-5 flex flex-col justify-between">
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
                        <span className="rounded-full bg-[#070708]/85 border border-[#23262C] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C5FF3D]">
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
                            className="rounded bg-[#070708] border border-[#23262C]/80 px-2 py-0.5 font-mono text-[10px] text-[#94969C]"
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

      {/* 04 / TRANSPARENT PRICING (INR / USD + CATEGORY TABS) */}
      {vis.pricing !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#0B0C0E]/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  04 / TRANSPARENT INVESTMENT
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Clear Starting Pricing
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#94969C] max-w-xl">
                  Switch between Websites &amp; Apps or Video Editing, and view estimates in INR or USD.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-full border border-[#23262C] bg-[#101113] p-1">
                  <button
                    type="button"
                    onClick={() => setPricingTab('webAndApps')}
                    className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      pricingTab === 'webAndApps'
                        ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    Websites &amp; Apps
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingTab('videoAndBrand')}
                    className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      pricingTab === 'videoAndBrand'
                        ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    Video &amp; Retainers
                  </button>
                </div>

                <div className="inline-flex rounded-full border border-[#23262C] bg-[#101113] p-1">
                  <button
                    type="button"
                    onClick={() => setCurrency('INR')}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      currency === 'INR'
                        ? 'bg-[#F2F2ED] text-[#070708] font-semibold'
                        : 'text-[#94969C] hover:text-[#F2F2ED]'
                    }`}
                  >
                    INR ₹
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      currency === 'USD'
                        ? 'bg-[#F2F2ED] text-[#070708] font-semibold'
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
                  className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between transition-all ${
                    tier.highlighted
                      ? 'border-[#C5FF3D]/70 bg-gradient-to-b from-[#14180D] via-[#101113] to-[#0B0C0E]'
                      : 'border-[#23262C] bg-[#101113]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#94969C]">
                        {tier.timeline}
                      </span>
                      {tier.badge && (
                        <span className="rounded-full bg-[#C5FF3D] px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#070708]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold text-[#F2F2ED]">
                      {tier.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#94969C] leading-relaxed">{tier.summary}</p>

                    <div className="mt-6 pb-6 border-b border-[#23262C]">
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
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                        tier.highlighted
                          ? 'bg-[#C5FF3D] text-[#070708] hover:opacity-95'
                          : 'border border-[#23262C] bg-[#070708] text-[#F2F2ED] hover:border-[#C5FF3D]'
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

      {/* 05 / HOW WE WORK (5-STEP INTERACTIVE PROCESS) */}
      {vis.approach !== false && approachSteps.length > 0 && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#070708]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="max-w-3xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                05 / HOW WE WORK
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                From Idea to Live Launch in 5 Steps
              </h2>
              <p className="text-sm sm:text-base text-[#94969C]">
                Every website, app, and video engagement follows a predictable, milestone-driven workflow.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {approachSteps.map((step, idx) => (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    idx === activeApproachIdx
                      ? 'border-[#C5FF3D] bg-[#14180D]'
                      : 'border-[#23262C] bg-[#101113] hover:border-[#C5FF3D]/40'
                  }`}
                >
                  <div className="font-mono text-xs text-[#C5FF3D]">{step.step}</div>
                  <div className="mt-1 font-display text-sm sm:text-base font-semibold text-[#F2F2ED]">
                    {step.title}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#94969C]">
                    {step.duration}
                  </div>
                </button>
              ))}
            </div>

            {approachSteps[activeApproachIdx] && (
              <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-6 sm:p-10 grid lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
                    STEP {approachSteps[activeApproachIdx].step} · {approachSteps[activeApproachIdx].duration}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2ED]">
                    {approachSteps[activeApproachIdx].title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#D4D6DC] leading-relaxed">
                    {approachSteps[activeApproachIdx].summary}
                  </p>
                </div>
                <div className="lg:col-span-4 rounded-2xl border border-[#23262C] bg-[#070708] p-5 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#94969C]">
                    Milestone Deliverable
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
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#0B0C0E]/75">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
            <div className="max-w-3xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                06 / WHY CHOOSE VYORA STUDIO
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                Built Like a Product Team, Not a Template Shop
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {whyPillars.map((pillar) => (
                <div
                  key={pillar.code}
                  className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-3"
                >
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
        <section className="vyora-scroll-section border-b border-[#23262C]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  07 / STUDIO COLLECTIVE
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Multidisciplinary Craft
                </h2>
              </div>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF3D] hover:underline"
              >
                Meet the Studio <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {team.slice(0, 3).map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl border border-[#23262C] bg-[#101113] p-7 space-y-4"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5FF3D]">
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

      {/* 08 / CTA BANNER */}
      {vis.ctaBanner !== false && (
        <section className="vyora-scroll-section">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="rounded-3xl border border-[#C5FF3D]/35 bg-gradient-to-br from-[#14180D] via-[#101113] to-[#070708] p-8 sm:p-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl">
                <div className="font-mono text-xs uppercase tracking-[0.24em] text-[#C5FF3D]">
                  {content.ctaBanner.eyebrow}
                </div>
                <h2 className="font-display text-3xl sm:text-6xl font-bold tracking-tight">
                  {content.ctaBanner.heading}
                </h2>
                <p className="text-[#94969C] text-sm sm:text-lg leading-relaxed">
                  {content.ctaBanner.body}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 w-full lg:w-auto">
                <Link
                  to={content.ctaBanner.buttonTo || '/project-inquiry'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#C5FF3D] px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] hover:scale-[1.02] transition-transform"
                >
                  {content.ctaBanner.buttonLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#23262C] px-7 py-4 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D]"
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
