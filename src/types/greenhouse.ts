export interface GreenhouseGas {
  id: number;
  name: string;
  formula: string;
  short_description: string;
  concentration_ppm: number;
  global_warming_potential_100y: number;
  temperature_change_c: number;
  image_url: string;
  video_url: string;
  likes_count: number;
  is_liked: boolean;
  published_at: string;
}
