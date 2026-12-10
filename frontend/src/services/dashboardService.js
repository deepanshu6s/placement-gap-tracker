import api from './api';

export const dashboardService = {
  getReadiness: async () => {
    const response = await api.get('/readiness/me');
    return response.data?.data ?? response.data;
  },
  getReadinessHistory: async () => {
    const response = await api.get('/readiness/me/history');
    return response.data.data;
  },
  getSkillGaps: async () => {
    const response = await api.get('/skill-gaps/me');
    return response.data.data;
  },
  recomputeGaps: async () => {
    const response = await api.post('/skill-gaps/recompute', {});
    return response.data.data;
  },
  getRecommendations: async () => {
    const response = await api.get('/recommendations/me');
    return response.data.data;
  },
  dismissRecommendation: async (id) => {
    const response = await api.post(`/recommendations/${id}/dismiss`, {});
    return response.data.data;
  },
  getCoachInsights: async () => {
    const response = await api.get('/recommendations/coach');
    return response.data.data;
  },
};

export default dashboardService;
