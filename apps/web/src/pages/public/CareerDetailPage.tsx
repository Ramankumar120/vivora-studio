import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Upload } from 'lucide-react';
import { apiRequest, uploadPrivateFile } from '../../lib/api';

interface CareerDetail {
  id: string;
  slug: string;
  title: string;
  department: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  optionalSkills: string[];
  experienceLevel: string;
  compensationRange: string | null;
  jobType: string;
  workMode: string;
  locationText: string | null;
  vacancies: number;
  deadline: string | null;
}

export const CareerDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [job, setJob] = useState<CareerDetail | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    applicantName: '',
    applicantEmail: '',
    phone: '',
    portfolioUrl: '',
    linkedinUrl: '',
    experienceYears: '',
    coverLetter: '',
    website: '',
  });
  const [resumeAssetId, setResumeAssetId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    apiRequest<CareerDetail>(`/public/careers/${slug}`)
      .then(setJob)
      .catch(() => setNotFound(true));
  }, [slug]);

  const handleResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const res = await uploadPrivateFile(file, 'resumes');
      setResumeAssetId(res.assetId);
      setResumeName(res.originalName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume upload failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ applicationId: string }>(`/public/careers/${job.id}/apply`, {
        method: 'POST',
        body: JSON.stringify({
          applicantName: form.applicantName,
          applicantEmail: form.applicantEmail,
          phone: form.phone || undefined,
          portfolioUrl: form.portfolioUrl || undefined,
          linkedinUrl: form.linkedinUrl || undefined,
          experienceYears: form.experienceYears ? Number(form.experienceYears) : undefined,
          coverLetter: form.coverLetter || undefined,
          resumeAssetId,
          website: form.website,
        }),
      });
      setConfirmationId(res.applicationId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 space-y-4">
        <h1 className="font-display text-3xl font-bold">Opening Not Found</h1>
        <Link to="/careers" className="text-xs font-mono text-[#C5FF3D]">
          ← Back to Careers
        </Link>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 font-mono text-xs text-[#94969C]">
        Loading role specification...
      </div>
    );
  }

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-5xl px-6 py-20 space-y-12">
        <Link
          to="/careers"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#94969C] hover:text-[#C5FF3D]"
        >
          <ArrowLeft className="h-4 w-4" /> All Careers
        </Link>

        <header className="space-y-4">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            {job.department} · {job.jobType.replace('_', ' ')} · {job.workMode}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">{job.title}</h1>
          <div className="flex flex-wrap gap-4 font-mono text-xs text-[#94969C]">
            <span>Experience: {job.experienceLevel}</span>
            {job.locationText && <span>· Location: {job.locationText}</span>}
            {job.compensationRange && <span>· {job.compensationRange}</span>}
            <span>· Vacancies: {job.vacancies}</span>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8 rounded-3xl border border-[#23262C] bg-[#101113] p-8">
          <div className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              Role Overview
            </h2>
            <p className="text-sm text-[#D4D6DC] leading-relaxed">{job.description}</p>

            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D] pt-2">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.requiredSkills.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-xs"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
              Responsibilities
            </h2>
            <ul className="space-y-2.5 text-sm text-[#D4D6DC]">
              {job.responsibilities.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C5FF3D] shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 sm:p-10 space-y-6">
          <h2 className="font-display text-2xl font-bold">Apply for {job.title}</h2>

          {confirmationId ? (
            <div className="rounded-2xl border border-[#C5FF3D]/40 bg-[#070708] p-6 space-y-2">
              <div className="flex items-center gap-2 font-mono text-sm text-[#C5FF3D]">
                <CheckCircle2 className="h-5 w-5" /> Application Submitted
              </div>
              <p className="text-sm text-[#D4D6DC]">
                Reference ID: <span className="font-mono">{confirmationId}</span>. Our hiring team at VYORA Studio will review your resume and portfolio.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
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
                  Full Name *
                </label>
                <input
                  required
                  value={form.applicantName}
                  onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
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
                  value={form.applicantEmail}
                  onChange={(e) => setForm({ ...form, applicantEmail: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Portfolio / Website
                </label>
                <input
                  type="url"
                  placeholder="https://"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Resume Upload (Private Access-Controlled Storage)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#23262C] bg-[#070708] px-4 py-3 text-xs font-mono text-[#D4D6DC] hover:border-[#C5FF3D]">
                  <Upload className="h-4 w-4 text-[#C5FF3D]" />
                  <span>{resumeName || 'Upload Resume (PDF, DOC, DOCX)'}</span>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleResume} className="hidden" />
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                  Cover Note
                </label>
                <textarea
                  rows={4}
                  value={form.coverLetter}
                  onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                  className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                />
              </div>
              {error && <div className="sm:col-span-2 text-xs text-red-400">{error}</div>}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#C5FF3D] px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
