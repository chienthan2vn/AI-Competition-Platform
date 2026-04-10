import api from './api';

export const userService = {
  getMe: () => api.get('/users/me'),
  updateMe: (data: any) => api.put('/users/me', data),
  getStats: () => api.get('/users/me/stats'),
  getMyCompetitions: () => api.get('/users/me/competitions'),
};
