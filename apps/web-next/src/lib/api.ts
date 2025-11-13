import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const api = {
  // Auth
  requestOTP: (phone: string) =>
    apiClient.post('/auth/otp', { phone }),

  verifyOTP: (phone: string, otp: string) =>
    apiClient.post('/auth/verify', { phone, otp }),

  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),

  register: (name: string, email: string, password: string) =>
    apiClient.post('/auth/register', { name, email, password }),

  // Products
  getProducts: (params?: any) =>
    apiClient.get('/products', { params }),

  getProduct: (id: string) =>
    apiClient.get(`/products/${id}`),

  getProductAvailability: (id: string, pincode: string) =>
    apiClient.get(`/products/${id}/availability`, { params: { pincode } }),

  // Search
  search: (query: string, params?: any) =>
    apiClient.get('/search', { params: { q: query, ...params } }),

  getSuggestions: (query: string) =>
    apiClient.get('/search/suggestions', { params: { q: query } }),

  // Cart
  getCart: () =>
    apiClient.get('/cart'),

  addToCart: (productId: string, quantity: number, variantSelection?: any) =>
    apiClient.post('/cart', { productId, quantity, variantSelection }),

  updateCartItem: (id: string, quantity: number) =>
    apiClient.put(`/cart/${id}`, { quantity }),

  removeFromCart: (id: string) =>
    apiClient.delete(`/cart/${id}`),

  clearCart: () =>
    apiClient.delete('/cart'),

  // Orders
  createOrder: (orderData: any) =>
    apiClient.post('/orders', orderData),

  getOrders: (params?: any) =>
    apiClient.get('/orders', { params }),

  getOrder: (id: string) =>
    apiClient.get(`/orders/${id}`),

  cancelOrder: (id: string) =>
    apiClient.post(`/orders/${id}/cancel`),

  trackOrder: (id: string) =>
    apiClient.get(`/orders/${id}/track`),

  // Payments
  createPayment: (orderId: string, method: string) =>
    apiClient.post('/payments/create', { orderId, method }),

  verifyPayment: (paymentData: any) =>
    apiClient.post('/payments/verify', paymentData),

  // Users
  getProfile: () =>
    apiClient.get('/users/profile'),

  updateProfile: (data: any) =>
    apiClient.put('/users/profile', data),

  getAddresses: () =>
    apiClient.get('/users/addresses'),

  addAddress: (address: any) =>
    apiClient.post('/users/addresses', address),

  updateAddress: (id: string, address: any) =>
    apiClient.put(`/users/addresses/${id}`, address),

  deleteAddress: (id: string) =>
    apiClient.delete(`/users/addresses/${id}`),

  getChildren: () =>
    apiClient.get('/users/children'),

  addChild: (child: any) =>
    apiClient.post('/users/children', child),

  getWishlist: () =>
    apiClient.get('/users/wishlist'),

  addToWishlist: (productId: string) =>
    apiClient.post('/users/wishlist', { productId }),

  removeFromWishlist: (productId: string) =>
    apiClient.delete(`/users/wishlist/${productId}`),
};

export default api;

