import axiosClient from './axiosClient';

export const cartApi = {
  get: () => axiosClient.get('/cart').then((r) => r.data),
  add: (productId, quantity = 1, variant) =>
    axiosClient.post('/cart', { productId, quantity, variant }).then((r) => r.data),
  update: (productId, quantity) =>
    axiosClient.patch(`/cart/${productId}`, { quantity }).then((r) => r.data),
  remove: (productId) => axiosClient.delete(`/cart/${productId}`).then((r) => r.data),
  clear: () => axiosClient.delete('/cart').then((r) => r.data),
};

export const wishlistApi = {
  get: () => axiosClient.get('/wishlist').then((r) => r.data),
  add: (productId) => axiosClient.post(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId) => axiosClient.delete(`/wishlist/${productId}`).then((r) => r.data),
  moveToCart: (productId) => axiosClient.post(`/wishlist/${productId}/move-to-cart`).then((r) => r.data),
};
