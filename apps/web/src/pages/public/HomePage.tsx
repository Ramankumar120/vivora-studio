import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Box, Cpu, Layers, Sparkles } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { apiRequest } from '../../lib/api';
import { HeroOrbScene } from '../../components/three/HeroOrbScene';

gsap.registerPlugin(ScrollTrigger);

interface HomePayload {
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    tagline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaTo: string;
    secondaryCtaLabel: string;
    secondaryCtaTo: string;
  };
  intro: {
    label: string;
    heading: string;
    body: string;
  };
  stats: Array<{ label: string; value: string; visible?: boolean }>;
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
  hero: {
    eyebrow: 'VYORA® · INDEPENDENT DIGITAL CREATIVE STUDIO · EST. 2026',
    headlineLine1: 'DESIGNING FUTURES',
    headlineLine2: 'THAT MOVE CULTURE.',
    tagline: 'MAKE IDEAS MATTER.',
    subheadline:
      'VYORA Studio crafts cinematic web platforms, interactive 3D worlds, and resilient full-stack digital products for ambitious brands.',
    primaryCtaLabel: 'Start a Project',
    primaryCtaTo: '/project-inquiry',
    secondaryCtaLabel: 'Explore Selected Work',
    secondaryCtaTo: '/work',
  },
  intro: {
    label: '01 / STUDIO MANIFESTO',
    heading: 'Where spatial storytelling meets production engineering.',
    body: 'We operate as a focused multidisciplinary collective across brand architecture, WebGL motion systems, and scalable product engineering.',
  },
  stats: [
    { label: 'Disciplines Integrated', value: '04', visible: true },
    { label: 'Engineering Standard', value: '100%', visible: true },
    { label: 'Studio Architecture', value: '2026', visible: true },
    { label: 'Global Delivery', value: '24/7', visible: true },
  ],
  sectionsVisibility: {
    hero: true,
    intro: true,
    stats: true,
    services: true,
    featuredProjects: true,
    teamPreview: true,
    ctaBanner: true,
  },
  sectionOrder: ['hero', 'intro', 'stats', 'services', 'featuredProjects', 'teamPreview', 'ctaBanner'],
  ctaBanner: {
    eyebrow: 'READY TO BUILD?',
    heading: 'MAKE IDEAS MATTER.',
    body: 'Share your product vision, timeline, and objectives. Our creative directors and principal engineers will scope an actionable roadmap.',
    buttonLabel: 'Submit Project Inquiry',
    buttonTo: '/project-inquiry',
  },
};

export const HomePage: React.FC = () => {
  const { settings } = useStudio();
  const containerRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HomePayload>(DEFAULT_HOME);
  const [services, setServices] = useState<PublicServiceItem[]>([]);
  const [projects, setProjects] = useState<PublicProjectItem[]>([]);
  const [team, setTeam] = useState<PublicTeamItem[]>([]);

  useEffect(() => {
    Promise.allSettled([
      apiRequest<{ payload: HomePayload }>('/public/pages/home'),
      apiRequest<PublicServiceItem[]>('/public/services'),
      apiRequest<PublicProjectItem[]>('/public/projects?featured=true'),
      apiRequest<PublicTeamItem[]>('/public/team'),
    ]).then(([homeRes, svcRes, projRes, teamRes]) => {
      if (homeRes.status === 'fulfilled' && homeRes.value?.payload) {
        setContent({ ...DEFAULT_HOME, ...homeRes.value.payload });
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
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.vyora-scroll-section').forEach((section) => {
        gsap.from(section, {
          y: 32,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [projects.length, services.length]);

  const iconForService = (iconName: string | null) => {
    switch (iconName) {
      case 'Box':
        return <Box className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Cpu':
        return <Cpu className="h-5 w-5 text-[#C5FF3D]" />;
      case 'Layers':
        return <Layers className="h-5 w-5 text-[#C5FF3D]" />;
      default:
        return <Sparkles className="h-5 w-5 text-[#C5FF3D]" />;
    }
  };

  const vis = content.sectionsVisibility || DEFAULT_HOME.sectionsVisibility;

  return (
    <div ref={containerRef} className="vyora-grid-bg">
      {/* HERO */}
      {vis.hero !== false && (
        <section className="relative min-h-[90vh] flex items-center overflow-hidden border-b border-[#23262C]">
          <div className="mx-auto max-w-7xl w-full px-6 py-20 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8 relative z-10">
              <div className="vyora-hero-reveal inline-flex items-center gap-3 rounded-full border border-[#23262C] bg-[#101113]/90 px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C5FF3D]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5FF3D]">
                  {content.hero.eyebrow}
                </span>
              </div>

              <h1 className="vyora-hero-reveal font-display text-5xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] font-bold leading-[0.94] tracking-[-0.03em] text-[#F2F2ED]">
                {content.hero.headlineLine1}
                <span className="block text-[#C5FF3D] mt-2">{content.hero.headlineLine2}</span>
              </h1>

              <p className="vyora-hero-reveal font-mono text-xs uppercase tracking-[0.26em] text-[#F2F2ED]">
                {settings.descriptor} · {content.hero.tagline || settings.tagline}
              </p>

              <p className="vyora-hero-reveal text-base sm:text-lg text-[#94969C] max-w-xl leading-relaxed">
                {content.hero.subheadline}
              </p>

              <div className="vyora-hero-reveal flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={content.hero.primaryCtaTo || '/project-inquiry'}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#C5FF3D] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] transition-transform hover:-translate-y-0.5"
                >
                  {content.hero.primaryCtaLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to={content.hero.secondaryCtaTo || '/work'}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#23262C] bg-[#101113] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D] hover:text-[#C5FF3D] transition-colors"
                >
                  {content.hero.secondaryCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 h-[360px] sm:h-[440px] lg:h-[520px] relative">
              <div className="absolute inset-0 rounded-3xl border border-[#23262C]/80 bg-gradient-to-b from-[#101113]/60 to-[#070708]/90 overflow-hidden">
                <HeroOrbScene />
                <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#94969C]">
                  <span>VYORA SPATIAL ENGINE</span>
                  <span className="text-[#C5FF3D]">INTERACTIVE 3D</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INTRO + STATS */}
      {vis.intro !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#0B0C0E]/80">
          <div className="mx-auto max-w-7xl px-6 py-24 grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                {content.intro.label}
              </span>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#F2F2ED]">
                {content.intro.heading}
              </h2>
              <p className="text-lg text-[#94969C] leading-relaxed max-w-2xl">
                {content.intro.body}
              </p>

              {vis.stats !== false && content.stats?.length > 0 && (
                <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-[#23262C]">
                  {content.stats
                    .filter((s) => s.visible !== false)
                    .map((stat) => (
                      <div key={stat.label}>
                        <div className="font-display text-3xl sm:text-4xl font-bold text-[#C5FF3D]">
                          {stat.value}
                        </div>
                        <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#94969C]">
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

      {/* SELECTED SERVICES */}
      {vis.services !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C]">
          <div className="mx-auto max-w-7xl px-6 py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  02 / CAPABILITIES
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Engineered for Impact
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF3D] hover:underline"
              >
                All Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {services.slice(0, 4).map((service) => (
                <div
                  key={service.id}
                  className="group rounded-2xl border border-[#23262C] bg-[#101113] p-8 transition-all hover:border-[#C5FF3D]/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl border border-[#23262C] bg-[#070708] flex items-center justify-center">
                      {iconForService(service.iconName)}
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[#94969C] group-hover:text-[#C5FF3D] transition-colors" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold text-[#F2F2ED]">
                    {service.title}
                  </h3>
                  {service.subtitle && (
                    <p className="mt-1 font-mono text-xs uppercase tracking-wider text-[#C5FF3D]">
                      {service.subtitle}
                    </p>
                  )}
                  <p className="mt-4 text-sm text-[#94969C] leading-relaxed">
                    {service.description}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {service.deliverables.slice(0, 4).map((del) => (
                      <span
                        key={del}
                        className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-[11px] text-[#D4D6DC]"
                      >
                        {del}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED WORK */}
      {vis.featuredProjects !== false && (
        <section className="vyora-scroll-section border-b border-[#23262C] bg-[#0B0C0E]">
          <div className="mx-auto max-w-7xl px-6 py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  03 / SELECTED WORK
                </div>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold">
                  Flagship Case Studies
                </h2>
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF3D] hover:underline"
              >
                Explore All Work <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {projects.slice(0, 3).map((project, idx) => (
                <Link
                  key={project.id}
                  to={`/work/${project.slug}`}
                  className="group rounded-2xl border border-[#23262C] bg-[#101113] overflow-hidden flex flex-col justify-between transition-all hover:border-[#C5FF3D]/70 hover:-translate-y-1"
                >
                  <div className="aspect-[16/10] bg-gradient-to-br from-[#181B20] via-[#101113] to-[#070708] relative overflow-hidden p-6 flex flex-col justify-between">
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
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="rounded-full bg-[#070708]/80 border border-[#23262C] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C5FF3D]">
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
                          className="rounded bg-[#070708] px-2 py-0.5 font-mono text-[10px] text-[#94969C]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TEAM PREVIEW */}
      {vis.teamPreview !== false && team.length > 0 && (
        <section className="vyora-scroll-section border-b border-[#23262C]">
          <div className="mx-auto max-w-7xl px-6 py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
                  04 / COLLECTIVE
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

      {/* CTA BANNER */}
      {vis.ctaBanner !== false && (
        <section className="vyora-scroll-section">
          <div className="mx-auto max-w-7xl px-6 py-24">
            <div className="rounded-3xl border border-[#C5FF3D]/35 bg-gradient-to-br from-[#14180D] via-[#101113] to-[#070708] p-10 sm:p-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl">
                <div className="font-mono text-xs uppercase tracking-[0.24em] text-[#C5FF3D]">
                  {content.ctaBanner.eyebrow}
                </div>
                <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
                  {content.ctaBanner.heading}
                </h2>
                <p className="text-[#94969C] text-base sm:text-lg leading-relaxed">
                  {content.ctaBanner.body}
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <Link
                  to={content.ctaBanner.buttonTo || '/project-inquiry'}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#C5FF3D] px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] hover:scale-[1.02] transition-transform"
                >
                  {content.ctaBanner.buttonLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#23262C] px-7 py-4 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D]"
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
