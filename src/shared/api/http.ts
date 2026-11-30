import axios from 'axios';

// Same-origin calls are proxied by Vite:
// /api -> FastAPI, /s3 -> MinIO.
export const http = axios.create({
  baseURL: '',
  withCredentials: true,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error?.response?.data?.detail;

    if (typeof detail === 'string') {
      error.message = detail;
    }

    return Promise.reject(error);
  },
);

function withBasePath(path: string): string {
  const base = import.meta.env.BASE_URL;

  return `${base.replace(/\/$/, '')}${path}`;
}

export function toMediaUrl(value?: string | null): string {
  if (!value) {
    return withBasePath('/media/default-greenhouse.jpg');
  }

  // Локальные изображения backend.
  if (value.startsWith('/static/media/')) {
    return withBasePath(
      value.replace('/static/media/', '/media/'),
    );
  }

  // Локальные демонстрационные медиафайлы.
  if (value.startsWith('/media/')) {
    return withBasePath(value);
  }

  // Если backend вернул только имя файла MinIO.
  if (!value.startsWith('http') && !value.startsWith('/')) {
    return `/s3/climate-media/${value}`;
  }

  // Путь к объекту MinIO.
  if (value.startsWith('/climate-media/')) {
    return `/s3${value}`;
  }

  // Полный URL MinIO.
  try {
    const url = new URL(value, window.location.origin);

    if (url.pathname.startsWith('/climate-media/')) {
      return `/s3${url.pathname}${url.search}${url.hash}`;
    }

    return value;
  } catch {
    return value;
  }
}