import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data;
  },
  register: async (email, password) => {
    const response = await api.post('/auth/register', { email, password });
    return response.data.data;
  },
  logout: async () => {
    await api.post('/auth/logout', {});
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
