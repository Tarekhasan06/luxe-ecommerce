import axiosClient from './axiosClient';

export const productApi = {
  getAll: (params) => axiosClient.get('/products', { params }).then((r) => r.data),
  getBySlug: (slug) => axiosClient.get(`/products/${slug}`).then((r) => r.data),
  getById: (id) => axiosClient.get(`/products/id/${id}`).then((r) => r.data),
  getHomeCollections: () => axiosClient.get('/products/collections/home').then((r) => r.data),
  getRelated: (id) => axiosClient.get(`/products/${id}/related`).then((r) => r.data),
  create: (data) => axiosClient.post('/products', data).then((r) => r.data),
  update: (id, data) => axiosClient.patch(`/products/${id}`, data).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/products/${id}`).then((r) => r.data),

  getReviews: (productId) => axiosClient.get(`/products/${productId}/reviews`).then((r) => r.data),
  getReviewEligibility: (productId) =>
    axiosClient.get(`/products/${productId}/reviews/eligibility`).then((r) => r.data),
  addReview: (productId, data) =>
    axiosClient.post(`/products/${productId}/reviews`, data).then((r) => r.data),
};

export const categoryApi = {
  getAll: () => axiosClient.get('/categories').then((r) => r.data),
  getAllFlat: () => axiosClient.get('/categories/all').then((r) => r.data),
  getBySlug: (slug) => axiosClient.get(`/categories/${slug}`).then((r) => r.data),
  create: (data) => axiosClient.post('/categories', data).then((r) => r.data),
  update: (id, data) => axiosClient.patch(`/categories/${id}`, data).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/categories/${id}`).then((r) => r.data),
};
