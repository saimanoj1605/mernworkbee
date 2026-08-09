import request from './http';

export const gigService = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    );
    const query = searchParams.toString();
    return request(`/gigs${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/gigs/${id}`),
  myGigs: () => request('/gigs/my'),
  create: (payload) =>
    request('/gigs', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/gigs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/gigs/${id}`, { method: 'DELETE' }),
  apply: (id, payload) =>
    request(`/gigs/${id}/apply`, { method: 'POST', body: JSON.stringify(payload || {}) }),
  getApplications: (id) => request(`/gigs/${id}/applications`),
  complete: (id) => request(`/gigs/${id}/complete`, { method: 'PATCH' }),
};
