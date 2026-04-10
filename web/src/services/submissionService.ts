import api from './api';

export const submissionService = {
  submit: (competitionId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/submissions/${competitionId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getMySubmissions: (competitionId?: string) => 
    api.get('/submissions/my', { params: { competition_id: competitionId } }),
  getSubmissionDetail: (submissionId: string) => 
    api.get(`/submissions/${submissionId}`)
};
