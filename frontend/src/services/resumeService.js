import api from './api';

export const resumeService = {
  getMyResume: async () => {
    const response = await api.get('/students/resume');
    return response.data.data;
  },

  uploadResume: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('resume', file);
    const response = await api.post('/students/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
      timeout: 30000,
    });
    return response.data.data;
  },

  reviewResume: async (reviewedData) => {
    const response = await api.put('/students/resume/review', reviewedData);
    return response.data.data;
  },

  deleteResume: async () => {
    const response = await api.delete('/students/resume');
    return response.data.data;
  },
};

export default resumeService;
