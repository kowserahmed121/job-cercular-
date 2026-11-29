import type {
  ApplicationStatus,
  ApplicationsQueryResponse,
  BootstrapResponse,
  Circular,
  JobApplication,
  JobPost,
  MasterData,
  UploadedFileMeta,
} from './types';
import { localFallbackApi } from './localFallbackApi';

let useStaticFallback = false;

const API_BASE = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function resolveApiUrl(path: string): string {
  return API_BASE ? `${API_BASE}${path}` : path;
}

function isStaticHostFallbackResponse(res: Response): boolean {
  if ([404, 405, 501, 502, 503].includes(res.status)) {
    return true;
  }
  const contentType = res.headers.get('content-type') || '';
  if (res.ok && !contentType.toLowerCase().includes('application/json')) {
    return true;
  }
  return false;
}

async function requestWithFallback<T>(
  url: string,
  options: RequestInit | undefined,
  fallbackFn: () => Promise<T>
): Promise<T> {
  if (useStaticFallback) {
    return fallbackFn();
  }

  try {
    const res = await fetch(resolveApiUrl(url), {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });

    if (isStaticHostFallbackResponse(res)) {
      useStaticFallback = true;
      return fallbackFn();
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof TypeError) {
      useStaticFallback = true;
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  getBootstrap: () =>
    requestWithFallback<BootstrapResponse>(
      '/api/bootstrap',
      undefined,
      () => localFallbackApi.getBootstrap()
    ),

  createCircular: (payload: Partial<Circular>) =>
    requestWithFallback<Circular>(
      '/api/circulars',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.createCircular(payload)
    ),

  updateCircular: (id: string, payload: Partial<Circular>) =>
    requestWithFallback<Circular>(
      `/api/circulars/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.updateCircular(id, payload)
    ),

  duplicateCircular: (id: string) =>
    requestWithFallback<Circular>(
      `/api/circulars/${id}/duplicate`,
      { method: 'POST' },
      () => localFallbackApi.duplicateCircular(id)
    ),

  deleteCircular: (id: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/circulars/${id}`,
      { method: 'DELETE' },
      () => localFallbackApi.deleteCircular(id)
    ),

  addPost: (circularId: string, payload: Omit<JobPost, 'id'>) =>
    requestWithFallback<JobPost>(
      `/api/circulars/${circularId}/posts`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.addPost(circularId, payload)
    ),

  updatePost: (circularId: string, postId: string, payload: Partial<JobPost>) =>
    requestWithFallback<JobPost>(
      `/api/circulars/${circularId}/posts/${postId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.updatePost(circularId, postId, payload)
    ),

  deletePost: (circularId: string, postId: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/circulars/${circularId}/posts/${postId}`,
      { method: 'DELETE' },
      () => localFallbackApi.deletePost(circularId, postId)
    ),

  updateMasterData: (payload: Partial<MasterData>) =>
    requestWithFallback<MasterData>(
      '/api/master-data',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.updateMasterData(payload)
    ),

  uploadFile: async (type: 'photo' | 'cv', file: File): Promise<UploadedFileMeta> => {
    if (useStaticFallback) {
      return localFallbackApi.uploadFile(type, file);
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(resolveApiUrl(`/api/upload/${type}`), {
        method: 'POST',
        body: formData,
      });

      if (isStaticHostFallbackResponse(res)) {
        useStaticFallback = true;
        return localFallbackApi.uploadFile(type, file);
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }
      const meta = data as UploadedFileMeta;
      if (API_BASE && meta.url.startsWith('/')) {
        meta.url = `${API_BASE}${meta.url}`;
      }
      return meta;
    } catch (err) {
      if (err instanceof TypeError) {
        useStaticFallback = true;
        return localFallbackApi.uploadFile(type, file);
      }
      throw err;
    }
  },

  queryApplications: (params: Record<string, string>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, v);
    });
    return requestWithFallback<ApplicationsQueryResponse>(
      `/api/applications?${qs.toString()}`,
      undefined,
      () => localFallbackApi.queryApplications(params)
    );
  },

  lookupApplications: (q: string) =>
    requestWithFallback<{ applications: JobApplication[] }>(
      `/api/applications/lookup?q=${encodeURIComponent(q)}`,
      undefined,
      () => localFallbackApi.lookupApplications(q)
    ),

  createApplication: (
    payload: Omit<
      JobApplication,
      | 'id'
      | 'trackingId'
      | 'status'
      | 'adminNote'
      | 'allowApplicantEdit'
      | 'statusHistory'
      | 'createdAt'
      | 'updatedAt'
    >
  ) =>
    requestWithFallback<JobApplication>(
      '/api/applications',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.createApplication(payload)
    ),

  updateApplication: (
    id: string,
    payload: Partial<JobApplication>,
    actor: 'applicant' | 'admin' = 'applicant'
  ) =>
    requestWithFallback<JobApplication>(
      `/api/applications/${id}?actor=${actor}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.updateApplication(id, payload, actor)
    ),

  updateApplicationStatus: (
    id: string,
    status: ApplicationStatus,
    adminNote?: string,
    allowApplicantEdit?: boolean
  ) =>
    requestWithFallback<JobApplication>(
      `/api/applications/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote, allowApplicantEdit }),
      },
      () => localFallbackApi.updateApplicationStatus(id, status, adminNote, allowApplicantEdit)
    ),

  bulkUpdateApplicationStatus: (
    ids: string[],
    status: ApplicationStatus,
    adminNote?: string
  ) =>
    requestWithFallback<{ ok: boolean; updatedCount: number }>(
      '/api/applications/bulk-status',
      {
        method: 'POST',
        body: JSON.stringify({ ids, status, adminNote }),
      },
      () => localFallbackApi.bulkUpdateApplicationStatus(ids, status, adminNote)
    ),

  deleteApplication: (id: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/applications/${id}`,
      { method: 'DELETE' },
      () => localFallbackApi.deleteApplication(id)
    ),
};
