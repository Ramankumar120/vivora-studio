import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { apiRequest } from '../../lib/api';

export const ContactPage: React.FC = () => {
  const { settings } = useStudio();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    privacyConsent: false,
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ referenceCode: string }>('/public/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setRefCode(res.referenceCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-6xl px-6 py-24 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
              CONTACT VYORA STUDIO
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold">Let’s Talk.</h1>
            <p className="text-[#94969C] leading-relaxed">
              Have a press request, partnership idea, or general studio inquiry? Send us a direct note, or launch a full project brief.
            </p>
          </div>

          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4 text-sm">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Studio Email</div>
              <div className="mt-1 text-[#F2F2ED]">
                {settings.contactEmail || 'Configured by Studio Owner via Admin Settings'}
              </div>
            </div>
            {settings.contactPhone && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Phone</div>
                <div className="mt-1">{settings.contactPhone}</div>
              </div>
            )}
            {settings.locationText && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Location</div>
                <div className="mt-1">{settings.locationText}</div>
              </div>
            )}
          </div>

          <Link
            to="/project-inquiry"
            className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708]"
          >
            Submit Detailed Project Inquiry <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-[#23262C] bg-[#101113] p-8 sm:p-10">
          {refCode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-sm text-[#C5FF3D]">
                <CheckCircle2 className="h-5 w-5" /> Message Received ({refCode})
              </div>
              <p className="text-sm text-[#D4D6DC]">
                Thank you for contacting VYORA Studio. Our team has logged your message.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
              />
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Your Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Subject *
                </label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <label className="flex items-start gap-3 text-xs text-[#D4D6DC]">
                <input
                  type="checkbox"
                  required
                  checked={form.privacyConsent}
                  onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
                  className="mt-0.5 accent-[#C5FF3D]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/privacy" className="text-[#C5FF3D] underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {error && <div className="text-xs text-red-400">{error}</div>}
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-[#C5FF3D] px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708]"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
