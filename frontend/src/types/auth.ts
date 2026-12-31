export type UserRole = "owner" | "admin" | "manager" | "staff" | "platform_admin";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  organizationId: string;
  organizationName: string | null;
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

export type AuthSessionResponse = UserProfile;
