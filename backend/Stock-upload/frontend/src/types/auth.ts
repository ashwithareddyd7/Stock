export type UserRole = "owner" | "admin" | "manager" | "staff" | "platform_admin";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  fullName: string;
  organizationName: string;
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface AcceptInviteRequest {
  token: string;
  fullName: string;
  password: string;
}

export interface AuthSessionResponse {
  user: UserProfile;
  expiresAt: string;
}
