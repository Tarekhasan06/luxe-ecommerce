import axiosClient from './axiosClient';

export const authApi = {
  register: (data) => axiosClient.post('/auth/register', data).then((r) => r.data),
  login: (data) => axiosClient.post('/auth/login', data).then((r) => r.data),
  logout: () => axiosClient.post('/auth/logout').then((r) => r.data),
  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),
  updatePassword: (data) => axiosClient.patch('/auth/update-password', data).then((r) => r.data),
  updateProfile: (data) => axiosClient.patch('/users/me', data).then((r) => r.data),
  addAddress: (data) => axiosClient.post('/users/me/addresses', data).then((r) => r.data),
  updateAddress: (id, data) => axiosClient.patch(`/users/me/addresses/${id}`, data).then((r) => r.data),
  deleteAddress: (id) => axiosClient.delete(`/users/me/addresses/${id}`).then((r) => r.data),
};
