import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Product API
export const getProducts = (params = {}) => api.get('/products', { params });
export const getProductById = (id) => api.get(`/products/${id}`);
export const createProduct = (productData) => api.post('/products', productData);
export const updateProduct = (id, productData) => api.put(`/products/${id}`, productData);
export const updateStock = (id, stockData) => api.patch(`/products/${id}/stock`, stockData);
export const reorderProduct = (id, quantity) => api.post(`/products/${id}/reorder`, quantity === undefined ? {} : { quantity });
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Vendor API
export const getVendors = (params = {}) => api.get('/vendors', { params });
export const getVendorById = (id) => api.get(`/vendors/${id}`);
export const createVendor = (vendorData) => api.post('/vendors', vendorData);
export const updateVendor = (id, vendorData) => api.put(`/vendors/${id}`, vendorData);
export const deleteVendor = (id) => api.delete(`/vendors/${id}`);
export const addProductToVendor = (vendorId, productId) => api.post(`/vendors/${vendorId}/products`, { product_id: productId });
export const removeProductFromVendor = (vendorId, productId) => api.delete(`/vendors/${vendorId}/products/${productId}`);
export const getVendorProducts = (vendorId) => api.get(`/vendors/${vendorId}/products`);

// Supplier Reorder API
export const getReorders = (params = {}) => api.get('/reorders', { params });
export const getReorderById = (id) => api.get(`/reorders/${id}`);

// Analytics API
export const getAnalyticsOverview = () => api.get('/analytics/overview');
export const getInventoryValue = () => api.get('/analytics/inventory-value');

// Audit Logs & Exports
export const getAuditLogs = (params = {}) => api.get('/audit-logs', { params });
export const exportProductsCSVUrl = `${API_BASE_URL}/export/products/csv`;
export const exportReordersCSVUrl = `${API_BASE_URL}/export/reorders/csv`;

export default api;
