import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { apiRequest, uploadAdminMedia } from '../../lib/api';

interface MediaItem {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  folder: string;
  publicUrl: string | null;
  createdAt: string;
}

export const MediaLibraryPage: React.FC = () => {
  const [assets, setAssets] = useState<MediaItem[]>([]);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [folder, setFolder] = useState('studio');
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    apiRequest<{ items: MediaItem[] }>('/admin/media')
      .then((res) => setAssets(res.items))
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      await uploadAdminMedia(file, visibility, folder);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Permanently delete this media asset?')) return;
    await apiRequest(`/admin/media/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
          ASSET STORAGE & ACCESS CONTROL
        </div>
        <h1 className="font-display text-3xl font-bold mt-1">Media Library</h1>
      </div>

      <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 flex flex-wrap items-center gap-4">
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as 'PUBLIC' | 'PRIVATE')}
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 font-mono text-xs"
        >
          <option value="PUBLIC">PUBLIC (Website Assets)</option>
          <option value="PRIVATE">PRIVATE (Internal / Restricted)</option>
        </select>
        <input
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          placeholder="Folder"
          className="rounded-xl border border-[#23262C] bg-[#070708] px-3 py-2 text-xs font-mono"
        />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C5FF3D] px-5 py-2.5 font-mono text-xs font-semibold uppercase text-[#070708]">
          <Upload className="h-4 w-4" /> Upload Asset
          <input type="file" onChange={handleUpload} className="hidden" />
        </label>
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="rounded-2xl border border-[#23262C] bg-[#101113] p-4 space-y-3"
          >
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className={asset.visibility === 'PUBLIC' ? 'text-[#C5FF3D]' : 'text-amber-400'}>
                {asset.visibility} · {asset.folder}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(asset.id)}
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="truncate text-sm font-medium">{asset.originalName}</div>
            <div className="text-xs font-mono text-[#94969C]">
              {asset.mimeType} · {(asset.sizeBytes / 1024).toFixed(1)} KB
            </div>
            {asset.publicUrl && (
              <input
                readOnly
                value={asset.publicUrl}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="w-full rounded bg-[#070708] px-2 py-1 font-mono text-[10px] text-[#C5FF3D]"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
