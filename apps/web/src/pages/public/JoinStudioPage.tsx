import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Upload } from 'lucide-react';
import { apiRequest, uploadPrivateFile } from '../../lib/api';

interface ProjectRoleOpening {
  id: string;
  slug: string;
  roleTitle: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  experienceLevel: string;
  headcount: number;
  durationLabel: string;
  compensation: string;
  workMode: string;
  deadline: string | null;
  project: {
    category: string;
    name: string;
    isPublic: boolean;
  };
}

export const JoinStudioPage: React.FC = () => {
  const [openings, setOpenings] = useState<ProjectRoleOpening[]>([]);
  const [selectedOpening, setSelectedOpening] = useState<ProjectRoleOpening | null>(null);
  const [form, setForm] = useState({
    applicantName: '',
    applicantEmail: '',
    phone: '',
    portfolioUrl: '',
    skills: '',
    availability: '',
    coverMessage: '',
    website: '',
  });
  const [resumeAssetId, setResumeAssetId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ProjectRoleOpening[]>('/public/project-hiring')
      .then(setOpenings)
      .catch(() => setOpenings([]));
  }, []);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpening) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ applicationId: string }>(
        `/public/project-hiring/${selectedOpening.id}/apply`,
        {
          method: 'POST',
          body: JSON.stringify({
            applicantName: form.applicantName,
            applicantEmail: form.applicantEmail,
            phone: form.phone || undefined,
            portfolioUrl: form.portfolioUrl || undefined,
            skills: form.skills
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            availability: form.availability,
            coverMessage: form.coverMessage || undefined,
            resumeAssetId,
            website: form.website,
          }),
        },
      );
      setSubmittedId(res.applicationId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
              JOIN THE STUDIO · PROJECT COLLABORATION
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold">
              Collaborate on Active Studio Engagements
            </h1>
            <p className="text-[#94969C] text-lg max-w-2xl">
              VYORA Studio operates two distinct talent tracks: sprint-based project contributor roles
              for client engagements, and permanent studio careers.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/careers"
              className="inline-flex items-center gap-2 rounded-full border border-[#C5FF3D] px-6 py-3 font-mono text-xs uppercase tracking-wider text-[#C5FF3D] hover:bg-[#C5FF3D] hover:text-[#070708] transition-colors"
            >
              View Permanent Studio Careers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            OPEN PROJECT-BASED CONTRIBUTOR ROLES
          </div>

          {openings.length === 0 ? (
            <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
              No active project-specific contributor roles are currently open. Check back soon or explore{' '}
              <Link to="/careers" className="text-[#C5FF3D] underline">
                Studio Careers
              </Link>
              .
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {openings.map((opening) => (
                <div
                  key={opening.id}
                  className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                      <span className="text-[#C5FF3D]">{opening.project.category}</span>
                      <span className="text-[#94969C]">
                        {opening.durationLabel} · {opening.workMode}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold">{opening.roleTitle}</h2>
                    <p className="text-sm text-[#94969C] leading-relaxed">{opening.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {opening.requiredSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-[10px] text-[#D4D6DC]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs font-mono text-[#94969C] space-y-1">
                      <div>Experience: {opening.experienceLevel}</div>
                      <div>Compensation: {opening.compensation}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpening(opening);
                      setSubmittedId(null);
                      setError(null);
                    }}
                    className="w-full rounded-full bg-[#C5FF3D] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] hover:opacity-95"
                  >
                    Apply for This Project Role
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedOpening && (
          <div className="rounded-3xl border border-[#C5FF3D]/40 bg-[#101113] p-8 sm:p-10 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-[#C5FF3D]">
                  PROJECT ROLE APPLICATION
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  {selectedOpening.roleTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOpening(null)}
                className="font-mono text-xs text-[#94969C] hover:text-[#F2F2ED]"
              >
                Close
              </button>
            </div>

            {submittedId ? (
              <div className="rounded-2xl border border-[#C5FF3D]/40 bg-[#070708] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#C5FF3D] font-mono text-sm">
                  <CheckCircle2 className="h-5 w-5" /> Application Received
                </div>
                <p className="text-sm text-[#D4D6DC]">
                  Your project contributor application ({submittedId}) has been recorded securely.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="grid sm:grid-cols-2 gap-5">
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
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
                    Portfolio URL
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
                    Availability *
                  </label>
                  <input
                    required
                    placeholder="e.g. Immediate, 25 hrs/week"
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                    Skills (comma-separated)
                  </label>
                  <input
                    placeholder="Three.js, TypeScript, GLSL"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm focus:border-[#C5FF3D] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                    Resume / CV (Private Upload — PDF/DOCX)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#23262C] bg-[#070708] px-4 py-3 text-xs font-mono text-[#D4D6DC] hover:border-[#C5FF3D]">
                    <Upload className="h-4 w-4 text-[#C5FF3D]" />
                    <span>{resumeName || 'Choose Resume File'}</span>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#94969C] mb-2">
                    Relevant Experience & Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.coverMessage}
                    onChange={(e) => setForm({ ...form, coverMessage: e.target.value })}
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
                    {submitting ? 'Submitting...' : 'Submit Project Role Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
