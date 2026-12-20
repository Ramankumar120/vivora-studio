import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Upload } from 'lucide-react';
import { apiRequest, uploadPrivateFile } from '../../lib/api';

export const ProjectInquiryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Interactive 3D & Web Platforms';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    projectTitle: '',
    projectCategory: initialCategory,
    projectOverview: '',
    problemToSolve: '',
    projectObjectives: '',
    requiredFeatures: '',
    preferredTechnologies: '',
    referenceLinks: '',
    expectedDeliverables: '',
    estimatedBudget: '',
    currency: 'USD',
    preferredStartDate: '',
    expectedDeadline: '',
    additionalNotes: '',
    privacyConsent: false,
    website: '',
  });

  const [attachments, setAttachments] = useState<Array<{ id: string; name: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    emailConfirmationSent: boolean;
  } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const uploaded = await uploadPrivateFile(file, 'inquiry-attachments');
      setAttachments((prev) => [...prev, { id: uploaded.assetId, name: uploaded.originalName }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed.');
    }
  };

  const splitList = (val: string) =>
    val
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.privacyConsent) {
      setError('Please consent to the Privacy Policy before submitting.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const result = await apiRequest<{ referenceCode: string; emailConfirmationSent: boolean }>(
        '/public/inquiries',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: form.fullName,
            email: form.email,
            phone: form.phone || undefined,
            company: form.company || undefined,
            projectTitle: form.projectTitle,
            projectCategory: form.projectCategory,
            projectOverview: form.projectOverview,
            problemToSolve: form.problemToSolve,
            projectObjectives: form.projectObjectives,
            requiredFeatures: splitList(form.requiredFeatures),
            preferredTechnologies: splitList(form.preferredTechnologies),
            referenceLinks: splitList(form.referenceLinks),
            expectedDeliverables: splitList(form.expectedDeliverables),
            estimatedBudget: form.estimatedBudget ? Number(form.estimatedBudget) : undefined,
            currency: form.currency,
            preferredStartDate: form.preferredStartDate || undefined,
            expectedDeadline: form.expectedDeadline || undefined,
            attachmentAssetIds: attachments.map((a) => a.id),
            additionalNotes: form.additionalNotes || undefined,
            privacyConsent: form.privacyConsent,
            website: form.website,
          }),
        },
      );
      setConfirmation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="vyora-grid-bg">
        <section className="mx-auto max-w-3xl px-6 py-28">
          <div className="rounded-3xl border border-[#C5FF3D]/40 bg-[#101113] p-10 space-y-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              <CheckCircle2 className="h-5 w-5" /> INQUIRY RECEIVED
            </div>
            <h1 className="font-display text-4xl font-bold">
              Thank You for Reaching Out to VYORA Studio.
            </h1>
            <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-6 space-y-2">
              <div className="font-mono text-xs uppercase tracking-wider text-[#94969C]">
                Inquiry Reference Code
              </div>
              <div className="font-mono text-2xl font-bold text-[#C5FF3D]">
                {confirmation.referenceCode}
              </div>
            </div>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">
              Our creative and engineering leads will review your scope and respond with next steps.
              Submitting an inquiry initiates evaluation and does not automatically confirm project booking.
            </p>
            {!confirmation.emailConfirmationSent && (
              <p className="text-xs font-mono text-[#94969C]">
                Note: Please save your reference code above; automated email confirmation activates once SMTP credentials are configured by the studio owner.
              </p>
            )}
            <Link
              to="/"
              className="inline-flex rounded-full bg-[#C5FF3D] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
            >
              Return Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-5xl px-6 py-20 space-y-12">
        <div className="space-y-4">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            START A PROJECT WITH VYORA STUDIO
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold">Project Inquiry Brief</h1>
          <p className="text-[#94969C] text-lg max-w-2xl">
            Tell us what you are building, what problems need solving, and your target timeline.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {/* Section 1: Contact Details */}
          <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 space-y-6">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              01 / CLIENT DETAILS
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Full Name *
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Work Email *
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
                  Phone (Optional)
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Company / Brand
                </label>
                <input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Project Scope */}
          <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 space-y-6">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              02 / PROJECT ARCHITECTURE & GOALS
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Project Title *
                </label>
                <input
                  required
                  value={form.projectTitle}
                  onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Project Category *
                </label>
                <select
                  value={form.projectCategory}
                  onChange={(e) => setForm({ ...form, projectCategory: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                >
                  <option>Creative Direction & Digital Brand Systems</option>
                  <option>Interactive 3D & Web Platforms</option>
                  <option>Full-Stack Product & Platform Engineering</option>
                  <option>Design Systems & Product UI Engineering</option>
                  <option>Custom Digital Initiative</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Project Overview *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.projectOverview}
                  onChange={(e) => setForm({ ...form, projectOverview: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Problem to Solve *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.problemToSolve}
                  onChange={(e) => setForm({ ...form, problemToSolve: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Project Objectives *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.projectObjectives}
                  onChange={(e) => setForm({ ...form, projectObjectives: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Required Features (comma-separated)
                </label>
                <input
                  placeholder="Custom CMS, 3D Hero, OAuth"
                  value={form.requiredFeatures}
                  onChange={(e) => setForm({ ...form, requiredFeatures: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Preferred Technologies (Optional)
                </label>
                <input
                  placeholder="React, NestJS, Three.js"
                  value={form.preferredTechnologies}
                  onChange={(e) => setForm({ ...form, preferredTechnologies: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Expected Deliverables
                </label>
                <input
                  placeholder="Design system, Web app, Deployment"
                  value={form.expectedDeliverables}
                  onChange={(e) => setForm({ ...form, expectedDeliverables: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Reference Links (URLs)
                </label>
                <input
                  placeholder="https://example.com"
                  value={form.referenceLinks}
                  onChange={(e) => setForm({ ...form, referenceLinks: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Budget, Timeline & Attachments */}
          <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 space-y-6">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              03 / BUDGET, TIMELINE & DOCUMENTS
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Estimated Budget
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="25000"
                  value={form.estimatedBudget}
                  onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Currency
                </label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Preferred Start Date
                </label>
                <input
                  type="date"
                  value={form.preferredStartDate}
                  onChange={(e) => setForm({ ...form, preferredStartDate: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Expected Deadline
                </label>
                <input
                  type="date"
                  value={form.expectedDeadline}
                  onChange={(e) => setForm({ ...form, expectedDeadline: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C]">
                  Project Brief / RFP Attachments (Private Storage)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#23262C] bg-[#070708] px-4 py-3 text-xs font-mono text-[#D4D6DC] hover:border-[#C5FF3D]">
                  <Upload className="h-4 w-4 text-[#C5FF3D]" />
                  <span>Attach Document (PDF, Image, DOCX)</span>
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {attachments.map((a) => (
                      <span key={a.id} className="rounded bg-[#070708] px-2.5 py-1 font-mono text-xs text-[#C5FF3D]">
                        {a.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={form.additionalNotes}
                  onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 text-sm text-[#D4D6DC] cursor-pointer">
              <input
                type="checkbox"
                checked={form.privacyConsent}
                onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
                className="mt-1 h-4 w-4 accent-[#C5FF3D]"
              />
              <span>
                I consent to VYORA Studio processing this inquiry in accordance with the{' '}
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
              className="rounded-full bg-[#C5FF3D] px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] disabled:opacity-50"
            >
              {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
