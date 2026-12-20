const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

function getCookie(name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (isMutation) {
    const csrf = getCookie('vyora_csrf');
    if (csrf) {
      headers.set('x-csrf-token', csrf);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let payload: Record<string, unknown> | null = null;
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      payload = null;
    }
    const msg =
      (typeof payload?.message === 'string' && payload.message) ||
      (Array.isArray(payload?.message) ? payload.message.join(', ') : null) ||
      `Request failed (${response.status})`;
    throw new ApiError(msg, response.status, payload);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/csv')) {
    return (await response.text()) as T;
  }
  return (await response.json()) as T;
}

export function getGoogleOAuthLoginUrl(): string {
  return `${API_BASE}/auth/google`;
}

export async function uploadPrivateFile(file: File, folder: 'resumes' | 'inquiry-attachments') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  return apiRequest<{
    assetId: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
  }>('/public/uploads/private', {
    method: 'POST',
    body: formData,
  });
}

export async function uploadAdminMedia(
  file: File,
  visibility: 'PUBLIC' | 'PRIVATE',
  folder: string,
  altText?: string,
) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('visibility', visibility);
  formData.append('folder', folder);
  if (altText) formData.append('altText', altText);
  return apiRequest<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    visibility: string;
    publicUrl: string | null;
  }>('/admin/media', {
    method: 'POST',
    body: formData,
  });
}
