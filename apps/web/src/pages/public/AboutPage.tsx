import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface AboutPayload {
  heroTitle: string;
  heroSubtitle: string;
  storyTitle: string;
  storyBody: string;
  visionTitle: string;
  visionBody: string;
  missionTitle: string;
  missionBody: string;
  values: Array<{ code: string; title: string; description: string }>;
}

const FALLBACK_ABOUT: AboutPayload = {
  heroTitle: 'WE ARCHITECT DIGITAL EXPERIENCES THAT COMMAND ATTENTION.',
  heroSubtitle:
    'VYORA Studio is an independent digital creative studio uniting spatial design, interaction craft, and modern software engineering.',
  storyTitle: 'OUR STORY',
  storyBody:
    'Founded in 2026, VYORA Studio bridges experimental creative direction and dependable production engineering.',
  visionTitle: 'VISION',
  visionBody:
    'To set a benchmark for independent digital studios where kinetic aesthetics, 3D web craft, and enterprise-grade engineering operate as one cohesive discipline.',
  missionTitle: 'MISSION',
  missionBody:
    'MAKE IDEAS MATTER. We turn ambitious concepts into enduring digital flagships.',
  values: [
    {
      code: '01',
      title: 'ORIGINALITY OVER IMITATION',
      description: 'Every visual system and software architecture is authored specifically for the problem.',
    },
    {
      code: '02',
      title: 'PRECISION AT EVERY LAYER',
      description: 'Craftsmanship lives in shader frame budgets, typography, and relational data integrity alike.',
    },
  ],
};

export const AboutPage: React.FC = () => {
  const [content, setContent] = useState<AboutPayload>(FALLBACK_ABOUT);

  useEffect(() => {
    apiRequest<{ payload: AboutPayload }>('/public/pages/about')
      .then((res) => {
        if (res?.payload) setContent({ ...FALLBACK_ABOUT, ...res.payload });
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-16">
        <div className="max-w-4xl space-y-6">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            ABOUT VYORA STUDIO · EST. 2026
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.02]">
            {content.heroTitle}
          </h1>
          <p className="text-lg text-[#94969C] leading-relaxed">{content.heroSubtitle}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              {content.storyTitle}
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{content.storyBody}</p>
          </div>
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              {content.visionTitle}
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{content.visionBody}</p>
          </div>
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              {content.missionTitle}
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{content.missionBody}</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            STUDIO PRINCIPLES
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {content.values.map((v) => (
              <div key={v.code} className="rounded-2xl border border-[#23262C] bg-[#0B0C0E] p-8 space-y-3">
                <div className="font-mono text-xs text-[#C5FF3D]">{v.code}</div>
                <h2 className="font-display text-xl font-semibold">{v.title}</h2>
                <p className="text-sm text-[#94969C] leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-4">
          <Link
            to="/team"
            className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708]"
          >
            Explore Our Team <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            to="/project-inquiry"
            className="inline-flex items-center gap-2 rounded-full border border-[#23262C] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D]"
          >
            Start a Project
          </Link>
        </div>
      </section>
    </div>
  );
};
