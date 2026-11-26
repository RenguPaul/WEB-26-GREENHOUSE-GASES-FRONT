import type { AxiosInstance } from 'axios';
import { http } from '../http';

export interface GasListItem {
  id: number;
  name: string;
  formula?: string | null;
  global_warming_potential_100y?: number | null;
  short_description?: string | null;
  concentration_ppm?: number | null;
  temperature_change_c?: number | null;
  image_url: string;
  video_url: string;
  is_creator: number;
  likes_count: number;
}

export interface GasFeedItem extends Omit<GasListItem, 'is_creator'> {
  is_liked: number;
}

export interface GasDraft {
  id: number;
  name: string;
  formula?: string | null;
  global_warming_potential_100y?: number | null;
  short_description?: string | null;
  concentration_ppm?: number | null;
  temperature_change_c?: number | null;
  image_url: string;
  video_url: string;
}

export interface GasCreated {
  id: number;
  name: string;
  status: string;
  image_url: string;
  video_url: string;
}

export interface GasPublishData {
  short_description: string;
  concentration_ppm: number;
  global_warming_potential_100y: number;
}

export interface GasFilters {
  concentration?: number;
}

export class GreenhouseApi {
  constructor(private readonly client: AxiosInstance = http) {}

  async getGreenhouseGases(
    params: GasFilters = {},
  ): Promise<GasListItem[]> {
    const { data } = await this.client.get<GasListItem[]>(
      '/api/greenhouse-gases',
      { params },
    );

    return data;
  }

  async getPublishedGreenhouseGases(
    params: {
      greenhouse_gas_id?: number;
      next?: boolean;
    } = {},
  ): Promise<GasFeedItem[]> {
    const { data } = await this.client.get<GasFeedItem[]>(
      '/api/greenhouse-gases/published-gases',
      { params },
    );

    return data;
  }

  async getMyGreenhouseGas(): Promise<GasDraft> {
    const { data } = await this.client.get<GasDraft>(
      '/api/greenhouse-gases/my-gas',
    );

    return data;
  }

  async createGreenhouseGas(
    body: FormData,
  ): Promise<GasCreated> {
    const { data } = await this.client.post<GasCreated>(
      '/api/greenhouse-gases',
      body,
    );

    return data;
  }

  async publishGreenhouseGas(
    id: number,
    body: GasPublishData,
  ): Promise<GasCreated> {
    const { data } = await this.client.put<GasCreated>(
      `/api/greenhouse-gases/${id}/publish`,
      body,
    );

    return data;
  }

  async likeGreenhouseGas(
    id: number,
    like: 0 | 1,
  ): Promise<{
    greenhouse_gas_id: number;
    like: number;
    likes_count: number;
  }> {
    const { data } = await this.client.post(
      `/api/greenhouse-gases/${id}/like`,
      { like },
    );

    return data;
  }

  async deleteGreenhouseGas(
    id: number,
  ): Promise<{ id: number; status: string }> {
    const { data } = await this.client.delete(
      `/api/greenhouse-gases/${id}`,
    );

    return data;
  }
}

export const greenhouseApi = new GreenhouseApi();