import api from '../../../shared/api/axiosConfig';

export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};
