import {createMMKV} from 'react-native-mmkv';

const tokenStorage = createMMKV({id: 'ecom-auth'});

// Change this to your machine's LAN IP when testing on a physical device.
// For Android emulator use http://10.0.2.2:5000
export const API_BASE_URL = 'http://10.0.2.2:3333';

function getToken(): string | null {
  return tokenStorage.getString('token') ?? null;
}

export function saveToken(token: string) {
  tokenStorage.set('token', token);
}

export function clearToken() {
  tokenStorage.remove('token');
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {'Content-Type': 'application/json'};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error((json as {message?: string}).message ?? `HTTP ${res.status}`);
  }

  return json as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
