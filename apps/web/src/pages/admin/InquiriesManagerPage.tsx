import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface InquirySummary {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  company: string | null;
  projectTitle: string;
  projectCategory: string;
  estimatedBudget: string | number | null;
  currency: string;
  status: string;
  createdAt: string;
  convertedProject: { id: string; name: string } | null;
}

interface InquiryDetail extends InquirySummary {
  phone: string | null;
  projectOverview: string;
  problemToSolve: string;
  projectObjectives: string;
  requiredFeatures: string[];
  preferredTechnologies: string[];
  expectedDeliverables: string[];
  quotedAmount: string | number | null;
  attachmentAssetIds: string[];
  additionalNotes: string | null;
  notes: Array<{ id: string; content: string; createdAt: string; author: { name: string } }>;
  timeline: Array<{ id: string; toStatus: string; comment: string | null; createdAt: string }>;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const InquiriesManagerPage: React.FC = () => {
  const [items, setItems] = useState<InquirySummary[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<InquiryDetail | null>(null);
  const [newNote, setNewNote] = useState('');
  const [newStatus, setNewStatus] = useState('REVIEWING');
  const [quotedAmount, setQuotedAmount] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    const q = statusFilter ? `?status=${statusFilter}` : '';
    apiRequest<{ items: InquirySummary[] }>(`/admin/inquiries${q}`)
      .then((res) => setItems(res.items))
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const openInquiry = async (id: string) => {
    setMessage(null);
    const detail = await apiRequest<InquiryDetail>(`/admin/inquiries/${id}`);
    setSelected(detail);
    setNewStatus(detail.status);
    setQuotedAmount(detail.quotedAmount ? String(detail.quotedAmount) : '');
  };

  const updateStatus = async () => {
    if (!selected) return;
    await apiRequest(`/admin/inquiries/${selected.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: newStatus,
        quotedAmount: quotedAmount ? Number(quotedAmount) : null,
      }),
    });
    setMessage('Inquiry updated.');
    await openInquiry(selected.id);
    load();
  };

  const addNote = async () => {
    if (!selected || !newNote.trim()) return;
    await apiRequest(`/admin/inquiries/${selected.id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content: newNote }),
    });
    setNewNote('');
    await openInquiry(selected.id);
  };

  const convertToProject = async () => {
    if (!selected) return;
    try {
      const proj = await apiRequest<{ name: string }>(`/admin/inquiries/${selected.id}/convert-to-project`, {
        method: 'POST',
      });
      setMessage(`Converted to project "${proj.name}".`);
      await openInquiry(selected.id);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Conversion failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
            CLIENT PIPELINE
          </div>
          <h1 className="font-display text-3xl font-bold mt-1">Project Inquiries</h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#23262C] bg-[#101113] px-4 py-2 text-xs font-mono"
        >
          <option value="">All Statuses</option>
          <option value="NEW">NEW</option>
          <option value="REVIEWING">REVIEWING</option>
          <option value="DISCUSSION">DISCUSSION</option>
          <option value="PROPOSAL_SENT">PROPOSAL_SENT</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 text-sm text-[#94969C]">
              No inquiries found.
            </div>
          ) : (
            items.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => openInquiry(inq.id)}
                className={`w-full text-left rounded-2xl border p-5 transition-colors ${
                  selected?.id === inq.id
                    ? 'border-[#C5FF3D] bg-[#14180D]'
                    : 'border-[#23262C] bg-[#101113] hover:border-[#C5FF3D]/50'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#C5FF3D]">
                  <span>{inq.referenceCode}</span>
                  <span>{inq.status}</span>
                </div>
                <div className="mt-1 font-display font-semibold">{inq.projectTitle}</div>
                <div className="text-xs text-[#94969C] mt-1">
                  {inq.fullName} {inq.company ? `· ${inq.company}` : ''}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
              Select an inquiry to inspect details, record quotations, or convert approved inquiries into projects.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#23262C] pb-4">
                <div>
                  <div className="font-mono text-xs text-[#C5FF3D]">{selected.referenceCode}</div>
                  <h2 className="font-display text-2xl font-bold mt-1">{selected.projectTitle}</h2>
                  <div className="text-xs text-[#94969C] mt-1">
                    {selected.fullName} · {selected.email} {selected.phone ? `· ${selected.phone}` : ''}
                  </div>
                </div>
                {selected.status === 'APPROVED' && !selected.convertedProject && (
                  <button
                    type="button"
                    onClick={convertToProject}
                    className="rounded-full bg-[#C5FF3D] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
                  >
                    Create Project
                  </button>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#94969C]">Overview</div>
                  <p className="text-[#D4D6DC] mt-1">{selected.projectOverview}</p>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#94969C]">Problem & Objectives</div>
                  <p className="text-[#D4D6DC] mt-1">{selected.problemToSolve}</p>
                  <p className="text-[#94969C] mt-1">{selected.projectObjectives}</p>
                </div>
                {selected.attachmentAssetIds?.length > 0 && (
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#94969C]">Private Attachments</div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selected.attachmentAssetIds.map((aid) => (
                        <a
                          key={aid}
                          href={`${API_BASE}/admin/media/private/${aid}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-[#C5FF3D]/40 px-3 py-1 font-mono text-xs text-[#C5FF3D]"
                        >
                          Download Attachment
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-3 border-t border-[#23262C] pt-4">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-xs font-mono"
                >
                  <option value="NEW">NEW</option>
                  <option value="REVIEWING">REVIEWING</option>
                  <option value="DISCUSSION">DISCUSSION</option>
                  <option value="PROPOSAL_SENT">PROPOSAL_SENT</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
                <input
                  type="number"
                  placeholder="Quoted Amount"
                  value={quotedAmount}
                  onChange={(e) => setQuotedAmount(e.target.value)}
                  className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={updateStatus}
                  className="rounded-xl bg-[#C5FF3D] px-4 py-2 font-mono text-xs font-semibold uppercase text-[#070708]"
                >
                  Update Status
                </button>
              </div>

              {message && <div className="font-mono text-xs text-[#C5FF3D]">{message}</div>}

              <div className="space-y-3 border-t border-[#23262C] pt-4">
                <div className="font-mono text-xs uppercase tracking-wider text-[#94969C]">
                  Internal Notes
                </div>
                <div className="flex gap-2">
                  <input
                    placeholder="Add internal note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="flex-1 rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addNote}
                    className="rounded-xl border border-[#23262C] px-4 py-2 font-mono text-xs hover:border-[#C5FF3D]"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {selected.notes.map((n) => (
                    <div key={n.id} className="rounded-xl bg-[#070708] p-3 text-xs">
                      <div className="font-mono text-[#C5FF3D]">{n.author.name}</div>
                      <div className="mt-1 text-[#D4D6DC]">{n.content}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
