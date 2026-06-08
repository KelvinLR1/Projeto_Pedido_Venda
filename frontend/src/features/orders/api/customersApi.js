import api from '../../../shared/api/axiosConfig';

export const getCustomers = async () => {
  const response = await api.get('/customers');
  return response.data;
};

export const searchCustomers = async (q) => {
  if (!q || q.trim().length < 2) return [];
  const response = await api.get(`/customers/search?q=${encodeURIComponent(q)}`);
  return response.data;
};

export const getCustomerById = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};
