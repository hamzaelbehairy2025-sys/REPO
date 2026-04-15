import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: `${BASE_URL}/v1`,
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor — attach access token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('access_token');
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor — handle 401 and refresh
    this.client.interceptors.response.use(
      (response) => response.data,
      async (error: AxiosError) => {
        const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !original._retry) {
          original._retry = true;

          try {
            if (!this.refreshPromise) {
              this.refreshPromise = this.refreshAccessToken();
            }
            const newToken = await this.refreshPromise;
            this.refreshPromise = null;

            if (newToken) {
              localStorage.setItem('access_token', newToken);
              original.headers.Authorization = `Bearer ${newToken}`;
              return this.client(original);
            }
          } catch {
            this.refreshPromise = null;
            this.clearAuth();
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }
        }

        const message =
          (error.response?.data as any)?.message ||
          error.message ||
          'An unexpected error occurred';

        return Promise.reject(new Error(Array.isArray(message) ? message[0] : message));
      },
    );
  }

  private async refreshAccessToken(): Promise<string> {
    const response = await axios.post(
      `${BASE_URL}/v1/auth/refresh`,
      {},
      { withCredentials: true },
    );
    return (response.data as any)?.data?.accessToken;
  }

  private clearAuth() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
  }

  // ─── Auth ────────────────────────────────────────────
  auth = {
    register: (data: { email: string; password: string; username?: string }) =>
      this.client.post('/auth/register', data),

    login: (data: { email: string; password: string }) =>
      this.client.post('/auth/login', data),

    logout: () => this.client.post('/auth/logout'),

    me: () => this.client.get('/auth/me'),

    refresh: () => this.client.post('/auth/refresh'),
  };

  // ─── Products ────────────────────────────────────────
  products = {
    list: (params?: Record<string, any>) =>
      this.client.get('/products', { params }),

    get: (idOrSlug: string) => this.client.get(`/products/${idOrSlug}`),

    featured: (limit?: number) =>
      this.client.get('/products/featured', { params: { limit } }),

    related: (id: string, limit?: number) =>
      this.client.get(`/products/${id}/related`, { params: { limit } }),

    create: (data: Record<string, any>) =>
      this.client.post('/products', data),

    update: (id: string, data: Record<string, any>) =>
      this.client.put(`/products/${id}`, data),

    updateStatus: (id: string, status: string) =>
      this.client.patch(`/products/${id}/status`, { status }),

    toggleFeatured: (id: string) =>
      this.client.patch(`/products/${id}/featured`),

    delete: (id: string) => this.client.delete(`/products/${id}`),

    stats: () => this.client.get('/products/admin/stats'),

    createReview: (productId: string, data: { rating: number; title?: string; content: string }) =>
      this.client.post(`/products/${productId}/reviews`, data),
  };

  // ─── Categories ──────────────────────────────────────
  categories = {
    list: (lang?: string) =>
      this.client.get('/categories', { params: { lang } }),

    get: (id: string) => this.client.get(`/categories/${id}`),

    create: (data: Record<string, any>) =>
      this.client.post('/categories', data),

    update: (id: string, data: Record<string, any>) =>
      this.client.put(`/categories/${id}`, data),

    delete: (id: string) => this.client.delete(`/categories/${id}`),

    seed: () => this.client.post('/categories/seed'),
  };

  // ─── Orders ──────────────────────────────────────────
  orders = {
    myOrders: (params?: { page?: number; limit?: number }) =>
      this.client.get('/orders', { params }),

    get: (id: string) => this.client.get(`/orders/${id}`),

    cancel: (id: string) => this.client.delete(`/orders/${id}`),

    adminAll: (params?: Record<string, any>) =>
      this.client.get('/orders/admin/all', { params }),

    stats: () => this.client.get('/orders/admin/stats'),
  };

  // ─── Payments ────────────────────────────────────────
  payments = {
    config: () => this.client.get('/payments/config'),

    createCheckout: (items: { productId: string; quantity: number }[]) =>
      this.client.post('/payments/checkout', { items }),

    getSession: (sessionId: string) =>
      this.client.get(`/payments/session/${sessionId}`),
  };

  // ─── Uploads ─────────────────────────────────────────
  uploads = {
    image: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return this.client.post('/uploads/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },

    images: (files: File[]) => {
      const form = new FormData();
      files.forEach((f) => form.append('files', f));
      return this.client.post('/uploads/images', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },

    productFile: (file: File, onProgress?: (pct: number) => void) => {
      const form = new FormData();
      form.append('file', file);
      return this.client.post('/uploads/product-file', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        },
      });
    },

    presign: (fileName: string, contentType: string, folder?: string) =>
      this.client.post('/uploads/presign', { fileName, contentType, folder }),

    downloadUrl: (key: string) =>
      this.client.post('/uploads/presign/download', { key }),

    delete: (key: string) =>
      this.client.delete(`/uploads/${encodeURIComponent(key)}`),
  };

  // ─── Users ───────────────────────────────────────────
  users = {
    me: () => this.client.get('/users/me'),

    updateMe: (data: Record<string, any>) =>
      this.client.patch('/users/me', data),

    list: (params?: Record<string, any>) =>
      this.client.get('/users', { params }),

    get: (id: string) => this.client.get(`/users/${id}`),

    stats: () => this.client.get('/users/stats'),

    updateRole: (id: string, role: string) =>
      this.client.patch(`/users/${id}/role`, { role }),
  };
}

export const api = new ApiClient();
export default api;
