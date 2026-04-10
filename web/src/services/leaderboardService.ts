import api from './api';

export const leaderboardService = {
  getPublicLeaderboard: (competitionId: string, skip: number = 0, limit: number = 20) => 
    api.get(`/leaderboard/${competitionId}/public`, { params: { skip, limit } }),
    
  getPrivateLeaderboard: (competitionId: string, skip: number = 0, limit: number = 20) => 
    api.get(`/leaderboard/${competitionId}/private`, { params: { skip, limit } }),
    
  refreshLeaderboard: (competitionId: string) => 
    api.post(`/leaderboard/${competitionId}/refresh`)
};
