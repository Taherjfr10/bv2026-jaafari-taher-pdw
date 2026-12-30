import { environment } from '../../../../environments/environment';

const API_BASE_URL = environment.apiBaseUrl.replace(/\/+$/, '');

export const buildApiUrl = (path: string): string =>
  `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;

export const isApiRequest = (url: string): boolean =>
  url === API_BASE_URL || url.startsWith(`${API_BASE_URL}/`);

export const isApiEndpoint = (url: string, endpoint: string): boolean =>
  url.split('?')[0] === buildApiUrl(endpoint);
