import api from './api';

export const applicationService = {
  list: async () => {
    const response = await api.get('/applications');
    return response.data.data;
  },
  create: async (data) => {
    const response = await api.post('/applications', data);
    return response.data.data;
  },
  update: async (id, data) => {
    const response = await api.patch(`/applications/${id}`, data);
    return response.data.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/applications/${id}`);
    return response.data.data;
  },
};

export default applicationService;
