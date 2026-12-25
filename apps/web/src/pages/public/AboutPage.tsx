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
  heroTitle: 'WE BUILD WEBSITES, APPS & VISUAL STORIES THAT MAKE BRANDS UNFORGETTABLE.',
  heroSubtitle:
    'VYORA Studio is an independent digital creative studio uniting modern & 3D web development, full-stack application engineering, and crisp video editing.',
  storyTitle: 'WHO WE ARE',
  storyBody:
    'Founded in 2026, VYORA Studio removes the friction of hiring disconnected agencies. Founders and teams come to us when they need their website, application, and launch videos crafted with one unified creative standard.',
  visionTitle: 'VISION',
  visionBody:
    'To become the most dependable creative engineering partner for ambitious startups and creators — combining expressive modern & 3D design with fast, scalable production code.',
  missionTitle: 'MISSION',
  missionBody:
    'MAKE IDEAS MATTER. We translate raw product ideas into responsive websites, reliable web & mobile apps, and high-retention visual edits that win real customers.',
  values: [
    {
      code: '01',
      title: 'CLARITY FIRST, ZERO NOISE',
      description: 'Visitors should understand what your brand does within seconds on both mobile and desktop.',
    },
    {
      code: '02',
      title: 'PRODUCTION ENGINEERING',
      description: 'Type-safe APIs, relational databases, and fast frontends built for real-world traffic.',
    },
    {
      code: '03',
      title: 'CODE + MOTION COHESION',
      description: 'Your product interface, 3D showcases, and promo videos share one unmistakable visual language.',
    },
    {
      code: '04',
      title: 'OWNER CONTROL WITHOUT CODE',
      description: 'Every flagship platform includes an intuitive Admin Panel so your team can update content anytime.',
    },
  ],
};

export const AboutPage: React.FC = () => {
  const [content, setContent] = useState<AboutPayload>(FALLBACK_ABOUT);

  useEffect(() => {
    apiRequest<{ payload: AboutPayload }>('/public/pages/about')
      .then((res) => {
        if (res?.payload) {
          const isLegacy =
            res.payload.heroTitle === 'WE ARCHITECT DIGITAL EXPERIENCES THAT COMMAND ATTENTION.';
          setContent(isLegacy ? FALLBACK_ABOUT : { ...FALLBACK_ABOUT, ...res.payload });
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="vyora-grid-bg overflow-x-hidden">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-14 sm:space-y-16">
        <div className="max-w-4xl space-y-5 sm:space-y-6">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            ABOUT VYORA STUDIO · EST. 2026
          </div>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.05]">
            {content.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#94969C] leading-relaxed">{content.heroSubtitle}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 sm:p-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              {content.storyTitle}
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{content.storyBody}</p>
          </div>
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 sm:p-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              {content.visionTitle}
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{content.visionBody}</p>
          </div>
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 sm:p-8 space-y-4">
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
              <div key={v.code} className="rounded-2xl border border-[#23262C] bg-[#0B0C0E] p-6 sm:p-8 space-y-3">
                <div className="font-mono text-xs text-[#C5FF3D]">{v.code}</div>
                <h2 className="font-display text-xl font-semibold">{v.title}</h2>
                <p className="text-sm text-[#94969C] leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-4">
          <Link
            to="/services"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C5FF3D] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708]"
          >
            Explore Services &amp; Pricing <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            to="/project-inquiry"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#23262C] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F2ED] hover:border-[#C5FF3D]"
          >
            Start a Project
          </Link>
        </div>
      </section>
    </div>
  );
};
