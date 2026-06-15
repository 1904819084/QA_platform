import axios from 'axios';

export const http = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

http.interceptors.response.use((response) => response.data);
