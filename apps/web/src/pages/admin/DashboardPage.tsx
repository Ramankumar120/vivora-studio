import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface DashboardData {
  metrics: {
    activeProjects: number;
    newInquiries: number | null;
    openCareers: number | null;
    openProjectRoles: number | null;
    pendingApplications: number | null;
    activeTeamMembers: number;
  };
  recentInquiries: Array<{
    id: string;
    referenceCode: string;
    fullName: string;
    company: string | null;
    projectTitle: string;
    status: string;
    createdAt: string;
  }>;
  activeProjects: Array<{
    id: string;
    name: string;
    category: string;
    status: string;
    isPublic: boolean;
  }>;
  recentActivity: Array<{
    id: string;
    actorEmail: string | null;
    action: string;
    targetType: string;
    createdAt: string;
  }>;
}

interface SessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  lastActiveAt: string;
  isCurrent: boolean;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      apiRequest<DashboardData>('/admin/dashboard'),
      apiRequest<SessionItem[]>('/auth/sessions'),
    ])
      .then(([dash, sess]) => {
        setData(dash);
        setSessions(sess);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const revokeSession = async (id: string) => {
    await apiRequest(`/auth/sessions/${id}`, { method: 'DELETE' });
    load();
  };

  if (loading || !data) {
    return <div className="font-mono text-xs text-[#94969C]">Loading VYORA Control Center...</div>;
  }

  const cards = [
    { label: 'Active Projects', value: data.metrics.activeProjects, to: '/admin/projects' },
    data.metrics.newInquiries !== null
      ? { label: 'New Inquiries', value: data.metrics.newInquiries, to: '/admin/inquiries' }
      : null,
    data.metrics.openProjectRoles !== null
      ? { label: 'Open Project Roles', value: data.metrics.openProjectRoles, to: '/admin/project-hiring' }
      : null,
    data.metrics.openCareers !== null
      ? { label: 'Open Studio Careers', value: data.metrics.openCareers, to: '/admin/careers' }
      : null,
    data.metrics.pendingApplications !== null
      ? { label: 'Pending Applications', value: data.metrics.pendingApplications, to: '/admin/applications' }
      : null,
    { label: 'Active Team', value: data.metrics.activeTeamMembers, to: '/admin/team' },
  ].filter(Boolean) as Array<{ label: string; value: number; to: string }>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            VYORA STUDIO OPERATIONS
          </div>
          <h1 className="font-display text-3xl font-bold mt-1">
            Welcome back, {user?.name}
          </h1>
        </div>
        <div className="font-mono text-xs text-[#94969C]">
          Role: <span className="text-[#C5FF3D]">{user?.roleName}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 hover:border-[#C5FF3D]/60 transition-colors"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#94969C]">
              {c.label}
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-[#C5FF3D]">{c.value}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Active Projects</h2>
            <Link to="/admin/projects" className="font-mono text-xs text-[#C5FF3D]">
              Manage →
            </Link>
          </div>
          {data.activeProjects.length === 0 ? (
            <p className="text-sm text-[#94969C]">No projects available for your scope.</p>
          ) : (
            <div className="space-y-2.5">
              {data.activeProjects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="font-mono text-[10px] text-[#94969C]">{p.category}</div>
                  </div>
                  <span className="rounded bg-[#16181C] px-2.5 py-1 font-mono text-[10px] text-[#C5FF3D]">
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent Client Inquiries</h2>
            <Link to="/admin/inquiries" className="font-mono text-xs text-[#C5FF3D]">
              View All →
            </Link>
          </div>
          {data.recentInquiries.length === 0 ? (
            <p className="text-sm text-[#94969C]">No inquiries visible or none submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex items-center justify-between rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{inq.projectTitle}</div>
                    <div className="font-mono text-[10px] text-[#94969C]">
                      {inq.referenceCode} · {inq.fullName}
                    </div>
                  </div>
                  <span className="rounded bg-[#16181C] px-2.5 py-1 font-mono text-[10px] text-[#C5FF3D]">
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {data.recentActivity.length > 0 && (
        <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent Security & Admin Activity</h2>
            <Link to="/admin/audit-logs" className="font-mono text-xs text-[#C5FF3D]">
              Audit Trail →
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.recentActivity.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23262C] py-2 last:border-0"
              >
                <span className="font-mono text-[#C5FF3D]">{log.action}</span>
                <span className="text-[#94969C]">{log.actorEmail || 'System'}</span>
                <span className="font-mono text-[#72757C]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Your Active Admin Sessions</h2>
        <div className="space-y-2">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#23262C] bg-[#070708] px-4 py-3 text-xs"
            >
              <div className="space-y-0.5">
                <div className="font-mono text-[#F2F2ED]">
                  {s.isCurrent ? 'Current Session' : 'Authenticated Device'} · {s.ipAddress || 'Unknown IP'}
                </div>
                <div className="text-[#94969C] truncate max-w-md">{s.userAgent || 'Browser'}</div>
              </div>
              {!s.isCurrent && (
                <button
                  type="button"
                  onClick={() => revokeSession(s.id)}
                  className="rounded-lg border border-red-500/40 px-3 py-1 font-mono text-[11px] text-red-400 hover:bg-red-500/10"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
