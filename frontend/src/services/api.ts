import axios, { AxiosError } from "axios";
import { ApiError } from "../types";

export const TOKEN_STORAGE_KEY = "taskplanet.token";
export const PENDING_EMAIL_STORAGE_KEY = "taskplanet.pendingEmail";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/")
    ) {
      console.log("401 ERROR URL:", error.config?.url);
      console.log("401 ERROR RESPONSE:", error.response?.data);

      localStorage.removeItem(TOKEN_STORAGE_KEY);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export function toApiError(error: unknown, fallback: string): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; error?: string }
      | undefined;
    const message = data?.message ?? data?.error ?? fallback;
    return new ApiError(message, error.response?.status);
  }
  return new ApiError(fallback);
}
