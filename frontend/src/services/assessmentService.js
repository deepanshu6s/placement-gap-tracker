import api from './api';

export const assessmentService = {
  getTopics: async () => {
    const response = await api.get('/assessments/topics');
    return response.data.data;
  },
  getHistory: async () => {
    const response = await api.get('/assessments/history');
    return response.data.data;
  },
  startAttempt: async (skillId, options = {}) => {
    const response = await api.post('/assessments/start', {
      skill_id: skillId,
      ...options,
    });
    return response.data.data;
  },
  getQuestions: async (attemptId) => {
    const response = await api.get(`/assessments/${attemptId}/questions`);
    return response.data.data;
  },
  checkPracticeAnswer: async (attemptId, questionId, selectedOptionId) => {
    const response = await api.post(`/assessments/${attemptId}/check-answer`, {
      question_id: questionId,
      selected_option_id: selectedOptionId,
    });
    return response.data.data;
  },
  submitAttempt: async (attemptId, answers) => {
    const response = await api.post(`/assessments/${attemptId}/submit`, { answers });
    return response.data.data;
  },
  getResult: async (attemptId) => {
    const response = await api.get(`/assessments/${attemptId}/result`);
    return response.data.data;
  },
  getAttemptReview: async (attemptId) => {
    const response = await api.get(`/assessments/${attemptId}/review`);
    return response.data.data;
  },
};

export default assessmentService;
