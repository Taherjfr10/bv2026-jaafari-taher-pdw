export const API_ENDPOINTS = {
  auth: {
    register: 'auth/register',
    login: 'auth/login',
    refresh: 'auth/refresh',
    logout: 'auth/logout',
    logoutAll: 'auth/logout-all',
  },
  account: {
    me: 'account/me',
  },
} as const;

export const PUBLIC_AUTH_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.refresh,
];
