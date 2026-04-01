import { apiRequest } from "./client";

export interface AuthUser {
  id: number;
  email: string;
  created_at?: string;
}

interface AuthResponse {
  user: AuthUser;
}

interface LogoutResponse {
  message: string;
}

export interface AuthPayload {
  email: string;
  password: string;
}

export async function register(payload: AuthPayload): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function login(payload: AuthPayload): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiRequest<LogoutResponse>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getMe(): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/me");
  return data.user;
}
