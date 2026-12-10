import api from './api';

export const interviewService = {
  getQuestions: async () => {
    const response = await api.get('/interview-prep/questions');
    return response.data.data;
  },
  updateQuestionProgress: async (questionId, data) => {
    const response = await api.put(`/interview-prep/questions/${questionId}`, data);
    return response.data.data;
  },
  getMocks: async () => {
    const response = await api.get('/interview-prep/mocks');
    return response.data.data;
  },
  createMock: async (data) => {
    const response = await api.post('/interview-prep/mocks', data);
    return response.data.data;
  },
  getStarEntries: async () => {
    const response = await api.get('/interview-prep/star');
    return response.data.data;
  },
  saveStarEntry: async (data) => {
    const response = await api.post('/interview-prep/star', data);
    return response.data.data;
  },
  deleteStarEntry: async (id) => {
    const response = await api.delete(`/interview-prep/star/${id}`);
    return response.data.data;
  },
};

export default interviewService;
