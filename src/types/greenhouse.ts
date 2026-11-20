export interface GreenhouseGas {
  id: number;
  name: string;
  formula: string | null;
  short_description: string | null;
  concentration_ppm: number | null;
  global_warming_potential_100y: number | null;
  temperature_change_c: number | null;
  image_url: string;
  video_url: string;
  likes_count: number;
  is_liked: boolean | number;
  published_at?: string;
  is_creator?: number;
}