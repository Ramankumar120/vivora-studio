import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

interface CareerApp {
  id: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string | null;
  resumeAssetId: string | null;
  status: string;
  internalNotes: string | null;
  createdAt: string;
  career: { id: string; title: string; department: string };
}

interface ProjectApp {
  id: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string | null;
  availability: string;
  resumeAssetId: string | null;
  status: string;
  assignedToProject: boolean;
  internalNotes: string | null;
  createdAt: string;
  opening: { id: string; roleTitle: string; project: { name: string } };
}

export const ApplicationsManagerPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState<'careers' | 'project'>('careers');
  const [careerApps, setCareerApps] = useState<CareerApp[]>([]);
  const [projectApps, setProjectApps] = useState<ProjectApp[]>([]);

  const load = () => {
    if (hasPermission('careers:read')) {
      apiRequest<CareerApp[]>('/admin/careers/applications').then(setCareerApps).catch(() => undefined);
    }
    if (hasPermission('project_hiring:read')) {
      apiRequest<ProjectApp[]>('/admin/project-hiring/applications').then(setProjectApps).catch(() => undefined);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (type: 'careers' | 'project', id: string, status: string) => {
    const endpoint =
      type === 'careers'
        ? `/admin/careers/applications/${id}`
        : `/admin/project-hiring/applications/${id}`;
    await apiRequest(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  const exportCsv = async () => {
    const csv = await apiRequest<string>('/admin/careers/applications/export');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vyora-career-applications.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            CANDIDATE PIPELINE
          </div>
          <h1 className="font-display text-3xl font-bold mt-1">Applications Review</h1>
        </div>
        {tab === 'careers' && hasPermission('careers:export') && (
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-full border border-[#C5FF3D] px-5 py-2 font-mono text-xs uppercase tracking-wider text-[#C5FF3D]"
          >
            Export Career CSV
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('careers')}
          className={`rounded-full px-4 py-2 font-mono text-xs uppercase ${
            tab === 'careers' ? 'bg-[#C5FF3D] text-[#070708] font-semibold' : 'border border-[#23262C] text-[#94969C]'
          }`}
        >
          Studio Careers ({careerApps.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('project')}
          className={`rounded-full px-4 py-2 font-mono text-xs uppercase ${
            tab === 'project' ? 'bg-[#C5FF3D] text-[#070708] font-semibold' : 'border border-[#23262C] text-[#94969C]'
          }`}
        >
          Project-Based Roles ({projectApps.length})
        </button>
      </div>

      {tab === 'careers' ? (
        <div className="space-y-3">
          {careerApps.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-[#23262C] bg-[#101113] p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="font-display font-semibold">
                  {app.applicantName}{' '}
                  <span className="text-xs font-mono text-[#94969C]">({app.applicantEmail})</span>
                </div>
                <div className="text-xs text-[#94969C]">
                  Role: {app.career.title} · {app.career.department}
                </div>
                <div className="flex gap-3 pt-1 font-mono text-xs">
                  {app.portfolioUrl && (
                    <a href={app.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#C5FF3D]">
                      Portfolio ↗
                    </a>
                  )}
                  {app.resumeAssetId && (
                    <a
                      href={`${API_BASE}/admin/media/private/${app.resumeAssetId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#C5FF3D]"
                    >
                      View Resume (Private) ↗
                    </a>
                  )}
                </div>
              </div>
              <select
                value={app.status}
                onChange={(e) => updateStatus('careers', app.id, e.target.value)}
                className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 font-mono text-xs"
              >
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="REVIEWING">REVIEWING</option>
                <option value="SHORTLISTED">SHORTLISTED</option>
                <option value="SELECTED">SELECTED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {projectApps.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-[#23262C] bg-[#101113] p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="font-display font-semibold">
                  {app.applicantName}{' '}
                  <span className="text-xs font-mono text-[#94969C]">({app.applicantEmail})</span>
                </div>
                <div className="text-xs text-[#94969C]">
                  {app.opening.roleTitle} · Project: {app.opening.project.name} · {app.availability}
                </div>
                <div className="flex gap-3 pt-1 font-mono text-xs">
                  {app.portfolioUrl && (
                    <a href={app.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#C5FF3D]">
                      Portfolio ↗
                    </a>
                  )}
                  {app.resumeAssetId && (
                    <a
                      href={`${API_BASE}/admin/media/private/${app.resumeAssetId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#C5FF3D]"
                    >
                      View Resume (Private) ↗
                    </a>
                  )}
                </div>
              </div>
              <select
                value={app.status}
                onChange={(e) => updateStatus('project', app.id, e.target.value)}
                className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 font-mono text-xs"
              >
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="REVIEWING">REVIEWING</option>
                <option value="SHORTLISTED">SHORTLISTED</option>
                <option value="SELECTED">SELECTED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
