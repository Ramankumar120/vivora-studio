import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface LegalPayload {
  heading: string;
  lastUpdated: string;
  sections: Array<{ title: string; body: string }>;
}

export const LegalPage: React.FC<{ slug: 'privacy' | 'terms' }> = ({ slug }) => {
  const [content, setContent] = useState<LegalPayload | null>(null);

  useEffect(() => {
    apiRequest<{ payload: LegalPayload }>(`/public/pages/${slug}`)
      .then((res) => setContent(res.payload))
      .catch(() =>
        setContent({
          heading: slug === 'privacy' ? 'Privacy Policy' : 'Terms of Use',
          lastUpdated: '2026',
          sections: [
            {
              title: 'VYORA Studio Policy',
              body: 'This document is managed from the VYORA Studio CMS.',
            },
          ],
        }),
      );
  }, [slug]);

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-4xl px-6 py-24 space-y-10">
        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            VYORA STUDIO LEGAL
          </div>
          <h1 className="font-display text-4xl font-bold">
            {content?.heading || (slug === 'privacy' ? 'Privacy Policy' : 'Terms of Use')}
          </h1>
          {content?.lastUpdated && (
            <div className="font-mono text-xs text-[#94969C]">Updated: {content.lastUpdated}</div>
          )}
        </div>

        <div className="space-y-6">
          {(content?.sections || []).map((sec) => (
            <div key={sec.title} className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-2">
              <h2 className="font-display text-xl font-semibold">{sec.title}</h2>
              <p className="text-sm text-[#D4D6DC] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
