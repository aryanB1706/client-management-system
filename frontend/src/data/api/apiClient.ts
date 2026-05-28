import axios from 'axios';
import { tokenStorage } from '../storage/tokenStorage';

// For Android Emulator, use 10.0.2.2. For iOS Simulator/Web/Server use localhost.
// If testing on a physical device, update this to your machine's local IP address.
const DEFAULT_API_URL = 'https://client-management-backend-6dj7.onrender.com/api';

export const apiClient = axios.create({
  baseURL: DEFAULT_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

let activeToken: string | null = null;

export const setApiAuthToken = (token: string | null) => {
  activeToken = token;

  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
};

/**
 * Request Interceptor: Attach Sanctum Bearer token dynamically.
 */
apiClient.interceptors.request.use(
  async (config) => {
    const token = activeToken ?? (await tokenStorage.getToken());
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor: Automatically evict credentials on 401 Unauthorized errors.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      const requestAuthHeader =
        error.config?.headers?.Authorization ?? error.config?.headers?.authorization;
      const requestToken =
        typeof requestAuthHeader === 'string'
          ? requestAuthHeader.replace(/^Bearer\s+/i, '')
          : null;

      // Do not let an older unauthenticated request clear a fresh login/register token.
      if (!activeToken || requestToken === activeToken) {
        setApiAuthToken(null);
        await tokenStorage.clear();
      }
    }
    return Promise.reject(error);
  }
);
