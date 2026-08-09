import request from './http';

export const dashboardService = {
  student: () => request('/dashboard/student'),
  business: () => request('/dashboard/business'),
  earnings: () => request('/dashboard/student/earnings'),
};
