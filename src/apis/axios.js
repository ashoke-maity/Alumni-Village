import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_USER_API_URL,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    const url = config.url || '';
    const isAbsoluteURL = /^https?:\/\//i.test(url);
    const isApiRequest = !isAbsoluteURL || url.startsWith(import.meta.env.VITE_USER_API_URL);

    if (isApiRequest && token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
