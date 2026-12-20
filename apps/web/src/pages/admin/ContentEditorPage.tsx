import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface CmsPageRecord {
  id: string;
  slug: string;
  title: string;
  draftPayload: Record<string, unknown>;
  isPublished: boolean;
  version: number;
  publishedAt: string | null;
}

export const ContentEditorPage: React.FC = () => {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [activeSlug, setActiveSlug] = useState('home');
  const [draftText, setDraftText] = useState('{}');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const loadPages = () => {
    apiRequest<CmsPageRecord[]>('/admin/pages').then((list) => {
      setPages(list);
      const current = list.find((p) => p.slug === activeSlug) || list[0];
      if (current) {
        setActiveSlug(current.slug);
        setTitle(current.title);
        setDraftText(JSON.stringify(current.draftPayload, null, 2));
      }
    });
  };

  useEffect(() => {
    loadPages();
  }, []);

  const selectPage = (page: CmsPageRecord) => {
    setActiveSlug(page.slug);
    setTitle(page.title);
    setDraftText(JSON.stringify(page.draftPayload, null, 2));
    setStatus(null);
  };

  const handleSaveDraft = async () => {
    setStatus(null);
    try {
      const parsed = JSON.parse(draftText);
      await apiRequest(`/admin/pages/${activeSlug}`, {
        method: 'PUT',
        body: JSON.stringify({ title, draftPayload: parsed }),
      });
      setStatus('Draft saved. Click "Publish Live" to push to the public website.');
      loadPages();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Invalid JSON or save error.');
    }
  };

  const handlePublish = async () => {
    setStatus(null);
    try {
      const parsed = JSON.parse(draftText);
      await apiRequest(`/admin/pages/${activeSlug}`, {
        method: 'PUT',
        body: JSON.stringify({ title, draftPayload: parsed }),
      });
      await apiRequest(`/admin/pages/${activeSlug}/publish`, { method: 'POST' });
      setStatus(`Published "${activeSlug}" live and invalidated public cache.`);
      loadPages();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Publish failed.');
    }
  };

  const activeRecord = pages.find((p) => p.slug === activeSlug);

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          CMS CONTENT & PUBLISHING WORKFLOW
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Homepage, About & Legal Pages</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => selectPage(p)}
            className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider ${
              activeSlug === p.slug
                ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                : 'border border-[#23262C] bg-[#101113] text-[#94969C]'
            }`}
          >
            {p.slug} (v{p.version})
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block font-mono text-xs text-[#94969C] mb-1">Page Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div className="font-mono text-xs text-[#94969C]">
            Status:{' '}
            <span className="text-[#C5FF3D]">
              {activeRecord?.isPublished ? 'Published' : 'Draft Only'}
            </span>
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs text-[#94969C] mb-1">
            Structured Page Content (Hero, Intro, Visibility, Order, Values)
          </label>
          <textarea
            rows={18}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            className="w-full rounded-xl border border-[#23262C] bg-[#070708] p-4 font-mono text-xs text-[#D4D6DC] focus:border-[#C5FF3D] focus:outline-none"
          />
        </div>

        {status && <div className="font-mono text-xs text-[#C5FF3D]">{status}</div>}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="rounded-full border border-[#23262C] px-6 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[#C5FF3D]"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            Publish Live
          </button>
        </div>
      </div>
    </div>
  );
};
