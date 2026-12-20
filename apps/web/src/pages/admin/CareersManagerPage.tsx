import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface CareerRow {
  id: string;
  slug: string;
  title: string;
  department: string;
  jobType: string;
  workMode: string;
  status: string;
  _count: { applications: number };
}

export const CareersManagerPage: React.FC = () => {
  const [careers, setCareers] = useState<CareerRow[]>([]);
  const [form, setForm] = useState({
    title: '',
    department: 'Engineering',
    description: '',
    responsibilities: '',
    requiredSkills: '',
    experienceLevel: '3+ years',
    compensationRange: '',
    jobType: 'FULL_TIME',
    workMode: 'REMOTE',
    status: 'PUBLISHED',
  });

  const load = () => {
    apiRequest<CareerRow[]>('/admin/careers').then(setCareers).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/careers', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        responsibilities: form.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setForm({
      title: '',
      department: 'Engineering',
      description: '',
      responsibilities: '',
      requiredSkills: '',
      experienceLevel: '3+ years',
      compensationRange: '',
      jobType: 'FULL_TIME',
      workMode: 'REMOTE',
      status: 'PUBLISHED',
    });
    load();
  };

  const toggleStatus = async (c: CareerRow) => {
    const next = c.status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED';
    await apiRequest(`/admin/careers/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          PERMANENT & STUDIO TEAM ROLES
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Studio Careers Manager</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Job Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Department *"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <select
          value={form.jobType}
          onChange={(e) => setForm({ ...form, jobType: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        >
          <option value="FULL_TIME">FULL_TIME</option>
          <option value="PART_TIME">PART_TIME</option>
          <option value="CONTRACT">CONTRACT</option>
          <option value="INTERNSHIP">INTERNSHIP</option>
          <option value="FREELANCE">FREELANCE</option>
        </select>
        <select
          value={form.workMode}
          onChange={(e) => setForm({ ...form, workMode: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        >
          <option value="REMOTE">REMOTE</option>
          <option value="HYBRID">HYBRID</option>
          <option value="ONSITE">ONSITE</option>
        </select>
        <textarea
          required
          rows={2}
          placeholder="Job Description *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Responsibilities (one per line)"
          value={form.responsibilities}
          onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          placeholder="Required Skills (comma-separated)"
          value={form.requiredSkills}
          onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          placeholder="Compensation Range"
          value={form.compensationRange}
          onChange={(e) => setForm({ ...form, compensationRange: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            Publish Career Opening
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {careers.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#23262C] bg-[#101113] p-5"
          >
            <div>
              <div className="font-display font-semibold">{c.title}</div>
              <div className="text-xs text-[#94969C]">
                {c.department} · {c.jobType} · {c._count.applications} applicant(s)
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStatus(c)}
              className="rounded-lg border border-[#23262C] px-3 py-1.5 font-mono text-xs text-[#C5FF3D]"
            >
              {c.status} (Toggle)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
