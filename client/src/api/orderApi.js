import axiosClient from './axiosClient';

export const orderApi = {
  place: (data) => axiosClient.post('/orders', data).then((r) => r.data),
  getMine: () => axiosClient.get('/orders/my').then((r) => r.data),
  getById: (id) => axiosClient.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id, reason) => axiosClient.patch(`/orders/${id}/cancel`, { reason }).then((r) => r.data),

  // Admin
  getAll: (params) => axiosClient.get('/orders', { params }).then((r) => r.data),
  updateStatus: (id, status, note) =>
    axiosClient.patch(`/orders/${id}/status`, { status, note }).then((r) => r.data),
  markPaid: (id) => axiosClient.patch(`/orders/${id}/pay`).then((r) => r.data),
  getDashboardStats: () => axiosClient.get('/orders/stats/dashboard').then((r) => r.data),
};

export const couponApi = {
  validate: (code, subtotal) =>
    axiosClient.post('/coupons/validate', { code, subtotal }).then((r) => r.data),
  getAll: () => axiosClient.get('/coupons').then((r) => r.data),
  create: (data) => axiosClient.post('/coupons', data).then((r) => r.data),
  update: (id, data) => axiosClient.patch(`/coupons/${id}`, data).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/coupons/${id}`).then((r) => r.data),
};

export const adminUserApi = {
  getAll: (params) => axiosClient.get('/admin/users', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/admin/users/${id}`).then((r) => r.data),
  update: (id, data) => axiosClient.patch(`/admin/users/${id}`, data).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/admin/users/${id}`).then((r) => r.data),
};

export const reviewApi = {
  getAll: () => axiosClient.get('/reviews').then((r) => r.data),
  moderate: (id, isApproved) =>
    axiosClient.patch(`/reviews/${id}/moderate`, { isApproved }).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/reviews/${id}`).then((r) => r.data),
};

export const inquiryApi = {
  create: (data) => axiosClient.post('/inquiries', data).then((r) => r.data),
  getAll: (params) => axiosClient.get('/inquiries', { params }).then((r) => r.data),
  update: (id, status) => axiosClient.patch(`/inquiries/${id}`, { status }).then((r) => r.data),
};
