import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (config.data instanceof FormData) config.headers['Content-Type'] = undefined
  return config
})

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401 && !err.config._retry) {
      err.config._retry = true
      const refresh = localStorage.getItem('refresh')
      if (refresh) {
        try {
          const { data } = await api.post('/auth/token/refresh/', { refresh })
          localStorage.setItem('access', data.access)
          return api(err.config)
        } catch (_) {
          localStorage.removeItem('access')
          localStorage.removeItem('refresh')
          window.location.href = '/'
        }
      }
    }
    return Promise.reject(err)
  }
)

export default api

export const products = {
  list: (params) => api.get('/products/', { params }),
  get: (slug) => api.get(`/products/${slug}/`),
  categories: () => api.get('/products/categories/'),
  brands: () => api.get('/products/brands/'),
  createCategory: (data) => api.post('/products/categories/', data),
  createBrand: (data) => api.post('/products/brands/', data),
  inventoryList: () => api.get('/products/admin/inventory/'),
  updateVariantStock: (variantId, data) => api.patch(`/products/variants/${variantId}/`, data),
  // Admin: full product and variant CRUD
  adminList: () => api.get('/products/admin/products/'),
  adminGet: (id) => api.get(`/products/admin/products/${id}/`),
  adminCreate: (formData) => api.post('/products/admin/products/', formData),
  adminUpdate: (id, formData) => api.patch(`/products/admin/products/${id}/`, formData),
  adminDelete: (id) => api.delete(`/products/admin/products/${id}/`),
  createVariant: (data) => api.post('/products/variants/', data),
  updateVariant: (id, data) => api.patch(`/products/variants/${id}/`, data),
  deleteVariant: (id) => api.delete(`/products/variants/${id}/`),
}

export const orders = {
  create: (data) => api.post('/orders/', data),
  list: () => api.get('/orders/'),
  get: (id) => api.get(`/orders/${id}/`),
  byNumber: (orderNumber) => api.get(`/orders/by-number/${orderNumber}/`),
  dashboard: () => api.get('/orders/dashboard/'),
  updateStatus: (id, data) => api.patch(`/orders/${id}/`, data),
}

export const reviews = {
  list: (params) => api.get('/reviews/', { params }),
  create: (data) => api.post('/reviews/', data),
}

export const blog = {
  list: (params) => api.get('/blog/posts/', { params }),
  get: (slug) => api.get(`/blog/posts/${slug}/`),
}

export const auth = {
  login: (username, password) => api.post('/auth/token/', { username, password }),
  register: (data) => api.post('/auth/register/', data),
  profile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
}

export const subscriptions = {
  subscribe: (email) => api.post('/subscriptions/subscribe/', { email }),
}
