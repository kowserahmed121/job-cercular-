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

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getBootstrap: () => request<BootstrapResponse>('/api/bootstrap'),

  createCircular: (payload: Partial<Circular>) =>
    request<Circular>('/api/circulars', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCircular: (id: string, payload: Partial<Circular>) =>
    request<Circular>(`/api/circulars/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  duplicateCircular: (id: string) =>
    request<Circular>(`/api/circulars/${id}/duplicate`, {
      method: 'POST',
    }),

  deleteCircular: (id: string) =>
    request<{ ok: boolean }>(`/api/circulars/${id}`, {
      method: 'DELETE',
    }),

  addPost: (circularId: string, payload: Omit<JobPost, 'id'>) =>
    request<JobPost>(`/api/circulars/${circularId}/posts`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updatePost: (circularId: string, postId: string, payload: Partial<JobPost>) =>
    request<JobPost>(`/api/circulars/${circularId}/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deletePost: (circularId: string, postId: string) =>
    request<{ ok: boolean }>(`/api/circulars/${circularId}/posts/${postId}`, {
      method: 'DELETE',
    }),

  updateMasterData: (payload: Partial<MasterData>) =>
    request<MasterData>('/api/master-data', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  uploadFile: async (type: 'photo' | 'cv', file: File): Promise<UploadedFileMeta> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`/api/upload/${type}`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Upload failed');
    }
    return data as UploadedFileMeta;
  },

  queryApplications: (params: Record<string, string>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, v);
    });
    return request<ApplicationsQueryResponse>(`/api/applications?${qs.toString()}`);
  },

  lookupApplications: (q: string) =>
    request<{ applications: JobApplication[] }>(
      `/api/applications/lookup?q=${encodeURIComponent(q)}`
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
    request<JobApplication>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateApplication: (
    id: string,
    payload: Partial<JobApplication>,
    actor: 'applicant' | 'admin' = 'applicant'
  ) =>
    request<JobApplication>(`/api/applications/${id}?actor=${actor}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateApplicationStatus: (
    id: string,
    status: ApplicationStatus,
    adminNote?: string,
    allowApplicantEdit?: boolean
  ) =>
    request<JobApplication>(`/api/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote, allowApplicantEdit }),
    }),

  bulkUpdateApplicationStatus: (
    ids: string[],
    status: ApplicationStatus,
    adminNote?: string
  ) =>
    request<{ ok: boolean; updatedCount: number }>('/api/applications/bulk-status', {
      method: 'POST',
      body: JSON.stringify({ ids, status, adminNote }),
    }),

  deleteApplication: (id: string) =>
    request<{ ok: boolean }>(`/api/applications/${id}`, {
      method: 'DELETE',
    }),
};
