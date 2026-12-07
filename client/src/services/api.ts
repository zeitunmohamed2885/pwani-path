
const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  'http://localhost:3000';

/**
 * Controls whether the frontend service layer uses isolated development mock data
 * or sends live HTTP requests to the NestJS backend at VITE_API_URL.
 * Set VITE_USE_MOCK_API=false in .env when connecting the real NestJS API.
 */
export const USE_MOCK_API =
  (import.meta.env.VITE_USE_MOCK_API as string | undefined) !== 'false';

export const TOKEN_STORAGE_KEY = 'pwanipath_access_token';
export const USER_STORAGE_KEY = 'pwanipath_user';

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthSession(token: string, userJson: string): void {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  sessionStorage.setItem(USER_STORAGE_KEY, userJson);

  // Remove any previous persistent authentication data.
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);

  // Clean up any legacy authentication data.
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(
    `${API_BASE_URL.replace(/\/$/, '')}${normalizedPath}`,
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers, ...rest } = options;
  const token = getStoredToken();

  const isFormData =
    typeof FormData !== 'undefined' && rest.body instanceof FormData;

  const mergedHeaders: HeadersInit = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    headers: mergedHeaders,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof payload === 'object' &&
      payload !== null &&
      'message' in payload
        ? String((payload as { message: unknown }).message)
        : null) || `Request failed with status ${response.status}`;

    throw new ApiClientError(message, response.status, payload);
  }

  return payload as T;
}

/**
 * Downloads a protected file using the current authentication token.
 * Returns the response as a Blob instead of parsing it as JSON or text.
 */
async function downloadFile(path: string): Promise<Blob> {
  const token = getStoredToken();

  const response = await fetch(buildUrl(path), {
    method: 'GET',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    let message = `CV download failed (${response.status}).`;

    if (contentType.includes('application/json')) {
      const payload: unknown = await response.json();

      if (
        typeof payload === 'object' &&
        payload !== null &&
        'message' in payload
      ) {
        message = String(
          (payload as { message: unknown }).message,
        );
      }
    } else {
      const responseText = await response.text();
      if (responseText) message = responseText;
    }

    throw new ApiClientError(message, response.status);
  }

  return response.blob();
}

export const apiClient = {
  get: <T>(path: string, params?: RequestOptions['params']) =>
    request<T>(path, { method: 'GET', params }),

  download: (path: string) => downloadFile(path),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  postFormData: <T>(path: string, body: FormData) =>
    request<T>(path, {
      method: 'POST',
      body,
    }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
};

export function mockDelay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), ms);
  });
}
