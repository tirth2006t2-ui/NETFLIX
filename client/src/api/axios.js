import axios from 'axios';


const instance = axios.create({
  baseURL: '/api'// Base URL for API requests (will proxy to localhost:5000 in dev via Vite)
});


instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;     // Add a request interceptor to attach JWT token
  },
  (error) => Promise.reject(error)
);

export default instance;
