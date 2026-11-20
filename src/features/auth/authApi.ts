import { http } from '../../shared/api/http';

export interface AuthUser { id: number; username: string; role: string; }
export async function loginRequest(username: string, password: string): Promise<AuthUser> {
  const { data } = await http.post<{ message: string; user_id: number; username: string; role: string }>('/api/users/auth', { username, password });
  return { id: data.user_id, username: data.username, role: data.role };
}
export async function logoutRequest(): Promise<void> {
  await http.post('/api/users/deauth');
}
export async function registerRequest(username: string, password: string): Promise<void> {
  await http.post('/api/users/register', { username, password });
}
