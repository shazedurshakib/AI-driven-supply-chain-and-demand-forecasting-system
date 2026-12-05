import axios from 'axios';

const api = axios.create({
  baseURL: 'https://ai-driven-supply-chain-and-demand.onrender.com/api', // <-- এখানে নতুন লিংক
});

// প্রতিটি রিকোয়েস্টের সাথে টোকেন অ্যাটাচ করবে
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;