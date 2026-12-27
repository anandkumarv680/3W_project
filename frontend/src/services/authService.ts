import {
  api,
  toApiError,
  TOKEN_STORAGE_KEY,
  PENDING_EMAIL_STORAGE_KEY,
} from "./api";
import { ApiError } from "../types";
import type { AuthSession, LoginPayload, SignupPayload, User } from "../types";

interface AuthApiResponse {
  token?: string;
  user?: {
    id?: string;
    _id?: string;
    username: string;
    email: string;
    avatarUrl?: string;
  };
  data?: {
    token?: string;
    user?: {
      id?: string;
      _id?: string;
      username: string;
      email: string;
      avatarUrl?: string;
    };
  };
}

// Save token and user details
function persistSession(token: string, user: User): AuthSession {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem("taskplanet.user", JSON.stringify(user));

  return { token, user };
}

// Convert backend response into frontend session
function createSession(response: AuthApiResponse): AuthSession {
  const result = response.data ?? response;

  if (!result.token || !result.user) {
    throw new ApiError("Invalid authentication response from server.");
  }

  const user: User = {
    id: result.user.id ?? result.user._id ?? "",
    username: result.user.username,
    email: result.user.email,
    avatarUrl: result.user.avatarUrl,
  };

  return persistSession(result.token, user);
}

// Signup: only sends the OTP, the user is not logged in yet
export async function signup(payload: SignupPayload): Promise<void> {
  try {
    await api.post("/auth/signup", payload);
    localStorage.setItem(PENDING_EMAIL_STORAGE_KEY, payload.email);
  } catch (error) {
    throw toApiError(error, "Could not create your account. Please try again.");
  }
}

export async function verifyOtp(email: string, otp: string): Promise<void> {
  try {
    await api.post("/auth/verify-otp", { email, otp });
    localStorage.removeItem(PENDING_EMAIL_STORAGE_KEY);
  } catch (error) {
    throw toApiError(error, "Invalid or expired code. Please try again.");
  }
}

export async function resendOtp(email: string): Promise<number> {
  try {
    const response = await api.post<{ expiresIn?: number }>(
      "/auth/resend-otp",
      { email },
    );
    return response.data.expiresIn ?? 600;
  } catch (error) {
    throw toApiError(error, "Could not resend the code. Please try again.");
  }
}

// Login
export async function login(payload: LoginPayload): Promise<AuthSession> {
  try {
    const response = await api.post<AuthApiResponse>("/auth/login", payload);

    return createSession(response.data);
  } catch (error) {
    if (error instanceof ApiError) throw error;

    throw toApiError(error, "Incorrect email or password.");
  }
}

// Get stored token
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

// Get stored user
export function getStoredUser(): User | null {
  const user = localStorage.getItem("taskplanet.user");

  return user ? (JSON.parse(user) as User) : null;
}

// Clear session
export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem("taskplanet.user");
}
