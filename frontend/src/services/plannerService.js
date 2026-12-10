import api from './api';

export const plannerService = {
  getOverview: async () => {
    const response = await api.get('/planner');
    return response.data.data;
  },
  updateTarget: async (weeklyHoursTarget) => {
    const response = await api.put('/planner/target', { weekly_hours_target: weeklyHoursTarget });
    return response.data.data;
  },
  createTask: async (data) => {
    const response = await api.post('/planner/tasks', data);
    return response.data.data;
  },
  updateTask: async (id, data) => {
    const response = await api.patch(`/planner/tasks/${id}`, data);
    return response.data.data;
  },
  deleteTask: async (id) => {
    const response = await api.delete(`/planner/tasks/${id}`);
    return response.data.data;
  },
};

export default plannerService;
