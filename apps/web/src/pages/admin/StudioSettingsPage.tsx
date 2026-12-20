import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { useStudio } from '../../context/StudioContext';

export const StudioSettingsPage: React.FC = () => {
  const { refreshSettings } = useStudio();
  const [form, setForm] = useState({
    studioName: 'VYORA Studio',
    shortName: 'VYORA',
    tagline: 'MAKE IDEAS MATTER.',
    descriptor: 'DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES',
    establishedYear: '2026',
    logoUrl: '',
    primaryColor: '#C5FF3D',
    backgroundColor: '#070708',
    textColor: '#F2F2ED',
    mutedColor: '#94969C',
    contactEmail: '',
    contactPhone: '',
    locationText: '',
    seoTitle: '',
    seoDescription: '',
    socialLinksJson: '{}',
    bannerEnabled: false,
    bannerText: '',
    bannerHref: '',
    copyrightText: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Record<string, unknown>>('/admin/settings').then((data) => {
      if (!data) return;
      const banner = (data.announcementBanner as Record<string, unknown> | null) || {};
      const footer = (data.footerConfig as Record<string, unknown> | null) || {};
      setForm({
        studioName: String(data.studioName || 'VYORA Studio'),
        shortName: String(data.shortName || 'VYORA'),
        tagline: String(data.tagline || 'MAKE IDEAS MATTER.'),
        descriptor: String(data.descriptor || ''),
        establishedYear: String(data.establishedYear || '2026'),
        logoUrl: String(data.logoUrl || ''),
        primaryColor: String(data.primaryColor || '#C5FF3D'),
        backgroundColor: String(data.backgroundColor || '#070708'),
        textColor: String(data.textColor || '#F2F2ED'),
        mutedColor: String(data.mutedColor || '#94969C'),
        contactEmail: String(data.contactEmail || ''),
        contactPhone: String(data.contactPhone || ''),
        locationText: String(data.locationText || ''),
        seoTitle: String(data.seoTitle || ''),
        seoDescription: String(data.seoDescription || ''),
        socialLinksJson: JSON.stringify(data.socialLinks || {}, null, 2),
        bannerEnabled: Boolean(banner.enabled),
        bannerText: String(banner.text || ''),
        bannerHref: String(banner.href || ''),
        copyrightText: String(footer.copyrightText || ''),
      });
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      let socialLinks = {};
      try {
        socialLinks = JSON.parse(form.socialLinksJson || '{}');
      } catch {
        throw new Error('Social links must be valid JSON.');
      }

      const existingPublic = await apiRequest<Record<string, unknown>>('/public/settings');
      const existingFooter = (existingPublic.footerConfig as Record<string, unknown>) || {};

      await apiRequest('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          studioName: form.studioName,
          shortName: form.shortName,
          tagline: form.tagline,
          descriptor: form.descriptor,
          establishedYear: form.establishedYear,
          logoUrl: form.logoUrl || null,
          primaryColor: form.primaryColor,
          backgroundColor: form.backgroundColor,
          textColor: form.textColor,
          mutedColor: form.mutedColor,
          contactEmail: form.contactEmail || null,
          contactPhone: form.contactPhone || null,
          locationText: form.locationText || null,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          socialLinks,
          announcementBanner: {
            enabled: form.bannerEnabled,
            text: form.bannerText,
            href: form.bannerHref || undefined,
          },
          footerConfig: {
            ...existingFooter,
            copyrightText: form.copyrightText,
          },
        }),
      });
      await refreshSettings();
      setMessage('Studio settings saved and public cache invalidated.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          BRAND & SYSTEM CONFIGURATION
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Studio Settings</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Studio Name</label>
            <input
              value={form.studioName}
              onChange={(e) => setForm({ ...form, studioName: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Short Wordmark</label>
            <input
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Descriptor</label>
            <input
              value={form.descriptor}
              onChange={(e) => setForm({ ...form, descriptor: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Primary Accent Color</label>
            <input
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Custom Logo URL (Optional)</label>
            <input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="/api/v1/media/public/..."
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Public Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="Leave empty until configured"
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Contact Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Studio Location</label>
            <input
              value={form.locationText}
              onChange={(e) => setForm({ ...form, locationText: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-[#94969C] mb-1">Footer Copyright Text</label>
            <input
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs text-[#94969C] mb-1">SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs text-[#94969C] mb-1">SEO Description</label>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs text-[#94969C] mb-1">Social Links (JSON)</label>
            <textarea
              rows={3}
              value={form.socialLinksJson}
              onChange={(e) => setForm({ ...form, socialLinksJson: e.target.value })}
              className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.bannerEnabled}
              onChange={(e) => setForm({ ...form, bannerEnabled: e.target.checked })}
              className="accent-[#C5FF3D]"
            />
            <span>Enable Top Announcement Banner</span>
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              placeholder="Announcement text"
              value={form.bannerText}
              onChange={(e) => setForm({ ...form, bannerText: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Target route (e.g. /project-inquiry)"
              value={form.bannerHref}
              onChange={(e) => setForm({ ...form, bannerHref: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {message && <div className="text-xs font-mono text-[#C5FF3D]">{message}</div>}

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#C5FF3D] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
        >
          {saving ? 'Saving...' : 'Save Studio Settings'}
        </button>
      </form>
    </div>
  );
};
