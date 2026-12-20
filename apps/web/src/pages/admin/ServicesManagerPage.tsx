import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  deliverables: string[];
  startingPrice: string | number | null;
  currency: string;
  displayOrder: number;
  status: string;
  featured: boolean;
}

export const ServicesManagerPage: React.FC = () => {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    deliverables: '',
    startingPrice: '',
    currency: 'USD',
    displayOrder: 0,
    status: 'PUBLISHED',
    featured: false,
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = () => {
    apiRequest<ServiceItem[]>('/admin/services').then(setServices).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (s: ServiceItem) => {
    setEditingId(s.id);
    setForm({
      title: s.title,
      subtitle: s.subtitle || '',
      description: s.description,
      deliverables: s.deliverables.join(', '),
      startingPrice: s.startingPrice ? String(s.startingPrice) : '',
      currency: s.currency || 'USD',
      displayOrder: s.displayOrder,
      status: s.status,
      featured: s.featured,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      subtitle: '',
      description: '',
      deliverables: '',
      startingPrice: '',
      currency: 'USD',
      displayOrder: 0,
      status: 'PUBLISHED',
      featured: false,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      title: form.title,
      subtitle: form.subtitle || undefined,
      description: form.description,
      deliverables: form.deliverables
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      startingPrice: form.startingPrice ? Number(form.startingPrice) : null,
      currency: form.currency,
      displayOrder: Number(form.displayOrder) || 0,
      status: form.status,
      featured: form.featured,
    };

    try {
      if (editingId) {
        await apiRequest(`/admin/services/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback('Service updated.');
      } else {
        await apiRequest('/admin/services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback('Service created.');
      }
      resetForm();
      load();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error saving service.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Archive and delete this service?')) return;
    await apiRequest(`/admin/services/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          CAPABILITIES CMS
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Services Manager</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4"
      >
        <div className="font-mono text-xs uppercase tracking-wider text-[#C5FF3D]">
          {editingId ? 'Edit Service' : 'Create New Service'}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Service Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
          <input
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Description *"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
          <input
            placeholder="Deliverables (comma-separated)"
            value={form.deliverables}
            onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Starting Price (Optional)"
            value={form.startingPrice}
            onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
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
        </div>
        {feedback && <div className="font-mono text-xs text-[#C5FF3D]">{feedback}</div>}
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            {editingId ? 'Update Service' : 'Add Service'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#23262C] px-5 py-2.5 font-mono text-xs text-[#94969C]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {services.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#23262C] bg-[#101113] p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold">{s.title}</span>
                <span className="rounded bg-[#070708] px-2 py-0.5 font-mono text-[10px] text-[#C5FF3D]">
                  {s.status}
                </span>
              </div>
              <div className="text-xs text-[#94969C] mt-1">{s.subtitle || s.slug}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(s)}
                className="rounded-lg border border-[#23262C] px-3 py-1.5 font-mono text-xs hover:border-[#C5FF3D]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-500/10"
                title="Delete Service"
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
