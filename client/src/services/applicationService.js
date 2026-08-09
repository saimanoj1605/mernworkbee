import request from './http';

export const applicationService = {
  myApplications: () => request('/applications/my'),
  candidates: () => request('/applications/candidates'),
  updateStatus: (id, status) =>
    request(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
