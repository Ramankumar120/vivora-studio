import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface TeamProfile {
  id: string;
  name: string;
  roleTitle: string;
  department: string | null;
  bio: string;
  skills: string[];
  availability: string;
  isPublic: boolean;
  isActive: boolean;
}

export const TeamManagerPage: React.FC = () => {
  const [members, setMembers] = useState<TeamProfile[]>([]);
  const [form, setForm] = useState({
    name: '',
    roleTitle: '',
    department: '',
    bio: '',
    skills: '',
    availability: 'AVAILABLE',
    isPublic: true,
  });

  const load = () => {
    apiRequest<TeamProfile[]>('/admin/team').then(setMembers).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/team', {
      method: 'POST',
      body: JSON.stringify({
        name: form.name,
        roleTitle: form.roleTitle,
        department: form.department || undefined,
        bio: form.bio,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        availability: form.availability,
        isPublic: form.isPublic,
      }),
    });
    setForm({
      name: '',
      roleTitle: '',
      department: '',
      bio: '',
      skills: '',
      availability: 'AVAILABLE',
      isPublic: true,
    });
    load();
  };

  const togglePublic = async (m: TeamProfile) => {
    await apiRequest(`/admin/team/${m.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublic: !m.isPublic }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this team profile?')) return;
    await apiRequest(`/admin/team/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          STUDIO ROSTER
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Team Manager</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Name or Practice Title *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Role Title *"
          value={form.roleTitle}
          onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          placeholder="Department"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <input
          placeholder="Skills (comma-separated)"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={2}
          placeholder="Biography *"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
        />
        <div className="sm:col-span-2 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              className="accent-[#C5FF3D]"
            />
            Visible on Public /team Page
          </label>
          <button
            type="submit"
            className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            Add Member
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {members.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#23262C] bg-[#101113] p-5"
          >
            <div>
              <div className="font-display font-semibold">{m.name}</div>
              <div className="text-xs text-[#94969C]">
                {m.roleTitle} · {m.availability}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublic(m)}
                className="rounded-lg border border-[#23262C] px-3 py-1 font-mono text-xs"
              >
                {m.isPublic ? 'Public' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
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
