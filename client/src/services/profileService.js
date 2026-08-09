import request from './http';

export const profileService = {
  getStudent: () => request('/profile/student'),
  saveStudent: (payload) =>
    request('/profile/student', { method: 'PUT', body: JSON.stringify(payload) }),
  getBusiness: () => request('/profile/business'),
  saveBusiness: (payload) =>
    request('/profile/business', { method: 'PUT', body: JSON.stringify(payload) }),
};
