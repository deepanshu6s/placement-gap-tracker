import api from './api';

export const dsaService = {
  getTopics: async () => {
    const response = await api.get('/dsa/topics');
    return response.data.data;
  },
  addProblem: async (data) => {
    const response = await api.post('/dsa/problems', data);
    return response.data.data;
  },
  updateProblemProgress: async (problemId, data) => {
    const response = await api.put(`/dsa/problems/${problemId}/progress`, data);
    return response.data.data;
  },
};

export default dsaService;
