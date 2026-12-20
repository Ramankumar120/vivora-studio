import React, { useEffect, useState } from 'react';
import { PERMISSIONS } from '@vyora/shared-types';
import { apiRequest } from '../../lib/api';

interface RoleRecord {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  isProtected: boolean;
  permissions: string[];
  _count: { memberships: number };
}

export const RolesManagerPage: React.FC = () => {
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['dashboard:view']);
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    apiRequest<RoleRecord[]>('/admin/roles').then(setRoles).catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const togglePerm = (perm: string) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await apiRequest('/admin/roles', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description: description || undefined,
          permissions: selectedPerms,
        }),
      });
      setName('');
      setDescription('');
      setSelectedPerms(['dashboard:view']);
      setMessage('Custom role created.');
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to create role.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          GRANULAR PERMISSION MATRIX
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Roles & RBAC</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-5"
      >
        <div className="font-mono text-xs uppercase tracking-wider text-[#C5FF3D]">
          Create Custom Role (Owner Only)
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Custom Role Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-3 rounded-xl border border-[#23262C] bg-[#070708]">
          {PERMISSIONS.map((perm) => (
            <label key={perm} className="flex items-center gap-2 text-xs font-mono cursor-pointer">
              <input
                type="checkbox"
                checked={selectedPerms.includes(perm)}
                onChange={() => togglePerm(perm)}
                className="accent-[#C5FF3D]"
              />
              <span className="truncate">{perm}</span>
            </label>
          ))}
        </div>

        {message && <div className="font-mono text-xs text-[#C5FF3D]">{message}</div>}

        <button
          type="submit"
          className="rounded-full bg-[#C5FF3D] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
        >
          Create Custom Role
        </button>
      </form>

      <div className="space-y-3">
        {roles.map((r) => (
          <div key={r.id} className="rounded-2xl border border-[#23262C] bg-[#101113] p-5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-display font-semibold">
                {r.name}{' '}
                <span className="font-mono text-[10px] text-[#C5FF3D] ml-2">({r.key})</span>
              </div>
              <span className="font-mono text-xs text-[#94969C]">
                {r._count.memberships} member(s) · {r.permissions.length} permission(s)
              </span>
            </div>
            {r.description && <p className="text-xs text-[#94969C]">{r.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};
