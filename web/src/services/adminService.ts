import api from './api';

export const adminService = {
  // Stats
  getDashboardStats: () => api.get('/admin/stats/dashboard'),
  
  // User Management
  getUsers: (skip = 0, limit = 100) => api.get(`/admin/users?skip=${skip}&limit=${limit}`),
  resetPassword: (userId: string, data: { new_password: string }) => 
    api.patch(`/admin/users/${userId}/reset-password`, data),
  promoteUser: (userId: string, data: { role: string }) => 
    api.post(`/admin/users/${userId}/promote`, data),
  batchDeleteUsers: (userIds: string[]) => 
    api.delete('/admin/users', { data: { user_ids: userIds } }),
    
  // Competition Management
  getCompetitions: () => api.get('/admin/competitions'),
  toggleCompetitionStatus: (compId: string, status: string) => 
    api.post(`/admin/competitions/${compId}/toggle-status`, { status }),
  forceRefreshLeaderboard: (compId: string) => 
    api.post(`/admin/competitions/${compId}/force-refresh-leaderboard`),
  deleteCompetition: (compId: string) => 
    api.delete(`/admin/competitions/${compId}`),
};
