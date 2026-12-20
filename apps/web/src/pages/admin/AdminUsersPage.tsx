import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface RoleOption {
  id: string;
  key: string;
  name: string;
}

interface MembershipItem {
  id: string;
  status: string;
  user: { id: string; email: string; name: string; lastLoginAt: string | null };
  role: { id: string; key: string; name: string };
}

export const AdminUsersPage: React.FC = () => {
  const [memberships, setMemberships] = useState<MembershipItem[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    apiRequest<MembershipItem[]>('/admin/admin-users').then(setMemberships).catch(() => undefined);
    apiRequest<RoleOption[]>('/admin/roles')
      .then((list) => {
        setRoles(list);
        if (list[0] && !inviteRoleId) {
          const nonOwner = list.find((r) => r.key !== 'OWNER') || list[0];
          setInviteRoleId(nonOwner.id);
        }
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await apiRequest('/admin/admin-users/invite', {
        method: 'POST',
        body: JSON.stringify({
          email: inviteEmail,
          name: inviteName || undefined,
          roleId: inviteRoleId,
        }),
      });
      setInviteEmail('');
      setInviteName('');
      setMessage('Administrator invited. They can activate via Google OAuth.');
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Invitation failed.');
    }
  };

  const updateMembership = async (id: string, body: Record<string, unknown>) => {
    setMessage(null);
    try {
      await apiRequest(`/admin/admin-users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          GOOGLE OAUTH ALLOWLIST & ACCESS
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Administrator Users</h1>
      </div>

      <form
        onSubmit={handleInvite}
        className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 grid sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#94969C] mb-1">
            Google Account Email *
          </label>
          <input
            required
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#94969C] mb-1">
            Display Name
          </label>
          <input
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#94969C] mb-1">
            Assign Role *
          </label>
          <select
            value={inviteRoleId}
            onChange={(e) => setInviteRoleId(e.target.value)}
            className="w-full rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-sm"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-[#C5FF3D] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
        >
          Invite Admin
        </button>
      </form>

      {message && <div className="font-mono text-xs text-[#C5FF3D]">{message}</div>}

      <div className="space-y-3">
        {memberships.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-[#23262C] bg-[#101113] p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="font-display font-semibold">{m.user.name}</div>
              <div className="font-mono text-xs text-[#94969C]">
                {m.user.email} · {m.role.name} ·{' '}
                <span className="text-[#C5FF3D]">{m.status}</span>
              </div>
            </div>
            {m.role.key !== 'OWNER' && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={m.role.id}
                  onChange={(e) => updateMembership(m.id, { roleId: e.target.value })}
                  className="rounded-lg border border-[#23262C] bg-[#070708] px-2.5 py-1.5 text-xs"
                >
                  {roles
                    .filter((r) => r.key !== 'OWNER')
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                </select>
                {m.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    onClick={() => updateMembership(m.id, { status: 'SUSPENDED' })}
                    className="rounded-lg border border-amber-500/40 px-3 py-1.5 font-mono text-xs text-amber-300"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateMembership(m.id, { status: 'ACTIVE' })}
                    className="rounded-lg border border-[#C5FF3D]/40 px-3 py-1.5 font-mono text-xs text-[#C5FF3D]"
                  >
                    Activate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Revoke admin access for ${m.user.email}?`)) {
                      updateMembership(m.id, { status: 'REVOKED' });
                    }
                  }}
                  className="rounded-lg border border-red-500/40 px-3 py-1.5 font-mono text-xs text-red-400"
                >
                  Revoke
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
