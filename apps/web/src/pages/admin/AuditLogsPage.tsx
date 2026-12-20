import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

interface AuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    apiRequest<{ items: AuditRow[] }>('/admin/audit-logs')
      .then((res) => setLogs(res.items))
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          IMMUTABLE SECURITY TRAIL
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Audit Logs</h1>
      </div>

      <div className="rounded-2xl border border-[#23262C] bg-[#101113] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#23262C] font-mono uppercase text-[#94969C]">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Target</th>
              <th className="p-4">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#23262C]">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-[#16181C]">
                <td className="p-4 font-mono text-[#94969C]">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="p-4 font-mono text-[#C5FF3D]">{log.action}</td>
                <td className="p-4">{log.actorEmail || 'System'}</td>
                <td className="p-4 font-mono text-[#94969C]">
                  {log.targetType} {log.targetId ? `(${log.targetId.slice(0, 8)}...)` : ''}
                </td>
                <td className="p-4 font-mono text-[#72757C]">{log.ipAddress || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
