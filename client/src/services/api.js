import axios from 'axios';

export const TOKEN_KEY = 'nexops_token';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired/invalid session: clear the token and send the user to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== '/login') window.location.assign('/login?expired=1');
    }
    return Promise.reject(error);
  }
);

/** Turns an Axios error into a readable message (including field-level validation details). */
export const getErrorMessage = (error) => {
  if (!error.response) return 'Cannot reach the server. Check that the API is running.';
  const { message, details } = error.response.data || {};
  if (details?.length) return details.map((d) => d.message).join('. ');
  return message || 'Something went wrong';
};

export default api;
