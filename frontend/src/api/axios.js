import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 60000, // 60 second global timeout (Keep from yesterday)
});

// Add JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ae_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Catch generic offline / generic drop networking errors
    if (!err.response || err.message === 'Network Error' || err.code === 'ERR_NETWORK' || err.code === 'ENOTFOUND') {
      err.message = 'Please connect to the internet';
    }

    if (err.response?.status === 401) {
      localStorage.removeItem('ae_token');
      localStorage.removeItem('ae_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
