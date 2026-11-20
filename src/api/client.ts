
const API_URL = '/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!response.ok) {
    let message = `Ошибка запроса: ${response.status}`;

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Ответ сервера может быть не в JSON.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface CurrentUser {
  id: number;
  username: string;
  role: string;
}

export interface DraftResponse {
  id: number;
  name: string;
  formula: string | null;
  global_warming_potential_100y: number | null;
  short_description: string | null;
  concentration_ppm: number | null;
  temperature_change_c: number | null;
  image_url: string;
  video_url: string;
}

export interface CreatedDraft {
  id: number;
  name: string;
  status: string;
  image_url: string;
  video_url: string;
}

export interface PublishedGas {
  id: number;
  name: string;
  formula: string | null;
  global_warming_potential_100y: number | null;
  short_description: string | null;
  concentration_ppm: number | null;
  temperature_change_c: number | null;
  image_url: string;
  video_url: string;
  is_liked: number;
  likes_count: number;
}

export interface CatalogGas {
  id: number;
  name: string;
  formula: string | null;
  global_warming_potential_100y: number | null;
  short_description: string | null;
  concentration_ppm: number | null;
  temperature_change_c: number | null;
  image_url: string;
  video_url: string;
  is_creator: number;
  likes_count: number;
}

export interface DeletedGas {
  id: number;
  status: string;
}

export const api = {
  currentUser() {
    return request<CurrentUser>('/users/me');
  },

  register(username: string, password: string) {
    return request<{
      id: number;
      username: string;
      role: string;
    }>('/users/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  login(username: string, password: string) {
    return request<{
      message: string;
      user_id: number;
      username: string;
      role: string;
    }>('/users/auth', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  logout() {
    return request<{ message: string }>('/users/deauth', {
      method: 'POST',
    });
  },

  async myDraft(): Promise<DraftResponse | null> {
    try {
      return await request<DraftResponse>(
        '/greenhouse-gases/my-gas',
      );
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 404
      ) {
        return null;
      }

      throw error;
    }
  },

  createDraft(data: {
    name: string;
    formula: string;
    image: File;
    video: File;
  }) {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('formula', data.formula);
    formData.append('image', data.image);
    formData.append('video', data.video);

    return request<CreatedDraft>(
      '/greenhouse-gases',
      {
        method: 'POST',
        body: formData,
      },
    );
  },

  publishDraft(
    id: number,
    data: {
      short_description: string;
      concentration_ppm: number;
      global_warming_potential_100y: number;
    },
  ) {
    return request<{
      id: number;
      name: string;
      status: string;
      image_url: string;
      video_url: string;
      published_at: string;
    }>(
      `/greenhouse-gases/${id}/publish`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    );
  },

  publishedGases() {
    return request<PublishedGas[]>(
      '/greenhouse-gases/published-gases',
    );
  },

  catalog(concentration?: number) {
    const query =
      concentration !== undefined && concentration > 0
        ? `?concentration=${encodeURIComponent(concentration)}`
        : '';

    return request<CatalogGas[]>(
      `/greenhouse-gases${query}`,
    );
  },

  like(id: number, value: 0 | 1) {
    return request<{
      greenhouse_gas_id: number;
      like: number;
      likes_count: number;
    }>(
      `/greenhouse-gases/${id}/like`,
      {
        method: 'POST',
        body: JSON.stringify({ like: value }),
      },
    );
  },

  deleteGas(id: number) {
    return request<DeletedGas>(
      `/greenhouse-gases/${id}`,
      {
        method: 'DELETE',
      },
    );
  },
};
