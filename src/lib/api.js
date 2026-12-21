import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://10.10.13.4:7005/api/v1').replace(/\/$/, '');
export const FILE_URL = API_URL.replace(/\/api\/v1$/, '');

export const imgUrl = (p) => {
  if (!p) return '';
  if (/^https?:\/\//.test(p)) return p;
  return FILE_URL + (p.startsWith('/') ? p : '/' + p);
};

export const api = axios.create({ baseURL: API_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !/\/auth\/(login|reset-password|verify-phone|forget-password)/.test(err.config.url)) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

// helper: unwraps { success, data, pagination }
export const get = (url, params) => api.get(url, { params }).then((r) => r.data);
