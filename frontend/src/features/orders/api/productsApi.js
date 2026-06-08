import api from '../../../shared/api/axiosConfig';

export const getProducts = async () => {
  const response = await api.get('/products');
  return response.data;
};

export const searchProducts = async (q) => {
  if (!q || q.trim().length < 2) return [];
  const response = await api.get(`/products/search?q=${encodeURIComponent(q)}`);
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};
