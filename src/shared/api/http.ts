import axios from 'axios';

// Same-origin calls are proxied by Vite: /api -> FastAPI, /s3 -> MinIO.
export const http = axios.create({
  baseURL: '',
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error?.response?.data?.detail;
    if (typeof detail === 'string') error.message = detail;
    return Promise.reject(error);
  },
);

export function toMediaUrl(value?: string | null): string {
  if (!value) {
    return '/media/default-greenhouse.jpg';
  }

  if (value.startsWith('/static/media/')) {
    return value.replace('/static/media/', '/media/');
  }

  // Файлы, для которых backend возвращает только имя
  if (!value.startsWith('http') && !value.startsWith('/')) {
    return `/s3/climate-media/${value}`;
  }

  // Путь к объекту MinIO
  if (value.startsWith('/climate-media/')) {
    return `/s3${value}`;
  }

  // Полный URL MinIO
  try {
    const url = new URL(value, window.location.origin);

    if (url.pathname.startsWith('/climate-media/')) {
      return `/s3${url.pathname}`;
    }

    return value;
  } catch {
    return value;
  }
}
