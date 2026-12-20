import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface ProjectRef {
  id: string;
  name: string;
}

interface ProjectOpening {
  id: string;
  roleTitle: string;
  durationLabel: string;
  compensation: string;
  status: string;
  workMode: string;
  project: { id: string; name: string };
  _count: { applications: number };
}

export const ProjectHiringPage: React.FC = () => {
  const [openings, setOpenings] = useState<ProjectOpening[]>([]);
  const [projects, setProjects] = useState<ProjectRef[]>([]);
  const [form, setForm] = useState({
    projectId: '',
    roleTitle: '',
    description: '',
    requiredSkills: '',
    experienceLevel: '3+ years',
    headcount: 1,
    durationLabel: '6 Weeks',
    compensation: 'Milestone fee',
    workMode: 'REMOTE',
    status: 'PUBLISHED',
  });

  const load = () => {
    apiRequest<ProjectOpening[]>('/admin/project-hiring').then(setOpenings).catch(() => undefined);
    apiRequest<ProjectRef[]>('/admin/projects').then((p) => {
      setProjects(p);
      if (p[0] && !form.projectId) {
        setForm((prev) => ({ ...prev, projectId: p[0].id }));
      }
    }).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/project-hiring', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setForm((prev) => ({ ...prev, roleTitle: '', description: '', requiredSkills: '' }));
    load();
  };

  const toggleStatus = async (item: ProjectOpening) => {
    const next = item.status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED';
    await apiRequest(`/admin/project-hiring/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          CLIENT ENGAGEMENT TALENT
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Project-Based Hiring</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-2 gap-4"
      >
        <select
          required
          value={form.projectId}
          onChange={(e) => setForm({ ...form, projectId: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        >
          <option value="">Select Client Project *</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Project Role Title *"
          value={form.roleTitle}
          onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={2}
          placeholder="Role Description *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          placeholder="Required Skills (comma-separated)"
          value={form.requiredSkills}
          onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Duration (e.g. 8 Weeks)"
          value={form.durationLabel}
          onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Compensation / Payment Terms"
          value={form.compensation}
          onChange={(e) => setForm({ ...form, compensation: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        >
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="DRAFT">DRAFT</option>
        </select>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            Create Project Opening
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {openings.map((o) => (
          <div
            key={o.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#23262C] bg-[#101113] p-5"
          >
            <div>
              <div className="font-display font-semibold">{o.roleTitle}</div>
              <div className="text-xs text-[#94969C]">
                Project: {o.project.name} · {o.durationLabel} · {o._count.applications} applicant(s)
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStatus(o)}
              className="rounded-lg border border-[#23262C] px-3 py-1.5 font-mono text-xs text-[#C5FF3D]"
            >
              {o.status} (Toggle)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
