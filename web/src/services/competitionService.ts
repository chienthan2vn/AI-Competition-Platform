import api from './api';

export const competitionService = {
  getCompetitions: (params?: any) => api.get('/competitions/', { params }),
  getCompetition: (slug: string) => api.get(`/competitions/${slug}`),
  create: (data: any) => api.post('/competitions/', data),
  update: (id: string, data: any) => api.put(`/competitions/${id}`, data),
  
  uploadBanner: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/competitions/${id}/banner`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  uploadDataset: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/competitions/${id}/dataset`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  uploadMetric: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/competitions/${id}/metric`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  enroll: (competitionId: string) => api.post(`/competitions/${competitionId}/enroll`),
  
  // Moderation & Members
  updateModeration: (subId: string, status: string, note?: string) => 
    api.patch(`/submissions/${subId}/moderation`, { moderation_status: status, note }),
  regradeSubmission: (subId: string) => api.post(`/submissions/${subId}/regrade`),
  downloadSubmission: (subId: string) => api.get(`/submissions/${subId}/download`, { responseType: 'blob' }),
  deleteSubmission: (subId: string) => api.delete(`/submissions/${subId}`),
  
  listMembers: (compId: string) => api.get(`/competitions/${compId}/members`),
  removeMember: (compId: string, userId: string) => api.delete(`/competitions/${compId}/members/${userId}`),
  
  listSubmissions: (compId: string) => api.get(`/submissions/competition/${compId}`),
  
  exportResults: (compId: string, format: string = 'csv') => 
    api.get(`/competitions/${compId}/export`, { params: { format }, responseType: 'blob' }),

  downloadTrainData: (compId: string) => 
    api.get(`/competitions/${compId}/train-data`, { responseType: 'blob' })
};
