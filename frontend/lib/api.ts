import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      if (!config.headers) {
        config.headers = {} as any;
      }
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ── Auth ────────────────────────────────────────────
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// ── Movies ──────────────────────────────────────────
export const movieApi = {
  getAll: (params?: {
    skip?: number;
    take?: number;
    category?: string;
    search?: string;
    trending?: boolean;
    featured?: boolean;
  }) => api.get('/movies', { params }),
  getTrending: () => api.get('/movies/trending'),
  getFeatured: () => api.get('/movies/featured'),
  getById: (id: string) => api.get(`/movies/${id}`),
  getRelated: (id: string) => api.get(`/movies/${id}/related`),
  create: (data: any) => api.post('/movies', data),
  update: (id: string, data: any) => api.patch(`/movies/${id}`, data),
  remove: (id: string) => api.delete(`/movies/${id}`),
};

// ── Categories ──────────────────────────────────────
export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id: string) => api.get(`/categories/${id}`),
};

// ── Favorites ───────────────────────────────────────
export const favoriteApi = {
  getAll: () => api.get('/favorites'),
  add: (movieId: string) => api.post(`/favorites/${movieId}`),
  remove: (movieId: string) => api.delete(`/favorites/${movieId}`),
  check: (movieId: string) => api.get(`/favorites/check/${movieId}`),
};

// ── Watch History ───────────────────────────────────
export const watchHistoryApi = {
  getAll: () => api.get('/watch-history'),
  getContinueWatching: () => api.get('/watch-history/continue-watching'),
  getByMovie: (movieId: string) => api.get(`/watch-history/${movieId}`),
  create: (data: { movieId: string; progress?: number; completed?: boolean }) =>
    api.post('/watch-history', data),
  update: (movieId: string, data: { progress?: number; completed?: boolean }) =>
    api.patch(`/watch-history/${movieId}`, data),
  remove: (movieId: string) => api.delete(`/watch-history/${movieId}`),
};

// ── Admin ───────────────────────────────────────────
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getMovies: (params?: { skip?: number; take?: number }) => api.get('/admin/movies', { params }),
  getUsers: (params?: { skip?: number; take?: number }) => api.get('/admin/users', { params }),
  getAnalytics: (dateRange?: string) => api.get('/admin/analytics', { params: { dateRange } }),
};

// ── Upload ──────────────────────────────────────────
export const uploadApi = {
  uploadImage: (file: File, type: 'thumbnail' | 'backdrop' | 'avatar') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 600000, // 10 minutes
    });
  },
  uploadVideo: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 600000, // 10 minutes
    });
  },
};

export default api;
