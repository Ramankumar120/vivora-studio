import React, { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  clientName: string | null;
  clientPublic: boolean;
  category: string;
  summary: string;
  description: string;
  techStack: string[];
  deliverables: string[];
  status: string;
  isPublic: boolean;
  isFeatured: boolean;
  timelineLabel: string | null;
  budget: string | number | null;
  currency: string;
}

export const ProjectsManagerPage: React.FC<{ initialNew?: boolean }> = ({ initialNew = false }) => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [showForm, setShowForm] = useState(initialNew);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    clientName: '',
    clientPublic: false,
    category: 'Interactive 3D & WebGL',
    summary: '',
    description: '',
    techStack: '',
    deliverables: '',
    timelineLabel: '',
    budget: '',
    status: 'ACTIVE',
    isPublic: false,
    isFeatured: false,
    coverImageUrl: '',
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = () => {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    apiRequest<ProjectItem[]>(`/admin/projects${q}`).then(setProjects).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, [search]);

  const startEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setShowForm(true);
    setForm({
      name: p.name,
      clientName: p.clientName || '',
      clientPublic: p.clientPublic,
      category: p.category,
      summary: p.summary,
      description: p.description,
      techStack: p.techStack.join(', '),
      deliverables: p.deliverables.join(', '),
      timelineLabel: p.timelineLabel || '',
      budget: p.budget ? String(p.budget) : '',
      status: p.status,
      isPublic: p.isPublic,
      isFeatured: p.isFeatured,
      coverImageUrl: '',
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      name: '',
      clientName: '',
      clientPublic: false,
      category: 'Interactive 3D & WebGL',
      summary: '',
      description: '',
      techStack: '',
      deliverables: '',
      timelineLabel: '',
      budget: '',
      status: 'ACTIVE',
      isPublic: false,
      isFeatured: false,
      coverImageUrl: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      name: form.name,
      clientName: form.clientName || undefined,
      clientPublic: form.clientPublic,
      category: form.category,
      summary: form.summary,
      description: form.description,
      techStack: form.techStack.split(',').map((s) => s.trim()).filter(Boolean),
      deliverables: form.deliverables.split(',').map((s) => s.trim()).filter(Boolean),
      timelineLabel: form.timelineLabel || undefined,
      budget: form.budget ? Number(form.budget) : null,
      status: form.status,
      isPublic: form.isPublic,
      isFeatured: form.isFeatured,
      ...(form.coverImageUrl ? { coverImageUrl: form.coverImageUrl } : {}),
    };

    try {
      if (editingId) {
        await apiRequest(`/admin/projects/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback('Project updated.');
      } else {
        await apiRequest('/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback('Project created.');
      }
      resetForm();
      load();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Archive and hide this project?')) return;
    await apiRequest(`/admin/projects/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            STUDIO DELIVERY & PORTFOLIO
          </div>
          <h1 className="font-display text-3xl font-bold mt-1">Projects Manager</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setShowForm((p) => !p);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
        >
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Project Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Category *"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Client Name (Private unless toggled public)"
              value={form.clientName}
              onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            >
              <option value="PLANNING">PLANNING</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="ON_HOLD">ON_HOLD</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
            <input
              required
              placeholder="Short Summary *"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Full Description / Case Study Narrative *"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Tech Stack (comma-separated)"
              value={form.techStack}
              onChange={(e) => setForm({ ...form, techStack: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Deliverables (comma-separated)"
              value={form.deliverables}
              onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Timeline (e.g. 12 Weeks)"
              value={form.timelineLabel}
              onChange={(e) => setForm({ ...form, timelineLabel: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Internal Budget"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
            <input
              placeholder="Cover Image URL (Optional)"
              value={form.coverImageUrl}
              onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                className="accent-[#C5FF3D]"
              />
              <span>Publish to Public /work</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="accent-[#C5FF3D]"
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.clientPublic}
                onChange={(e) => setForm({ ...form, clientPublic: e.target.checked })}
                className="accent-[#C5FF3D]"
              />
              <span>Show Client Name Publicly</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
            >
              {editingId ? 'Save Changes' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#23262C] px-5 py-2.5 font-mono text-xs text-[#94969C]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {feedback && <div className="font-mono text-xs text-[#C5FF3D]">{feedback}</div>}

      <input
        placeholder="Search projects by name, category, or client..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md rounded-xl border border-[#23262C] bg-[#101113] px-4 py-2.5 text-sm"
      />

      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#23262C] bg-[#101113] p-5"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-semibold">{p.name}</span>
                <span className="rounded bg-[#070708] px-2 py-0.5 font-mono text-[10px] text-[#C5FF3D]">
                  {p.status}
                </span>
                {p.isPublic && (
                  <span className="rounded border border-[#C5FF3D]/40 px-2 py-0.5 font-mono text-[10px] text-[#C5FF3D]">
                    PUBLIC
                  </span>
                )}
                {p.isFeatured && (
                  <span className="rounded border border-[#23262C] px-2 py-0.5 font-mono text-[10px] text-[#F2F2ED]">
                    FEATURED
                  </span>
                )}
              </div>
              <div className="text-xs text-[#94969C]">
                {p.category} · /{p.slug}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(p)}
                className="rounded-lg border border-[#23262C] px-3 py-1.5 font-mono text-xs hover:border-[#C5FF3D]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="rounded-lg border border-red-500/30 p-1.5 text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
