import { USE_MOCK_DATA } from "@/lib/constants";
import { sleep } from "@/lib/utils";
import { apiClient } from "@/services/api-client";
import type {
  AcceptInviteRequest,
  AuthSessionResponse,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UserProfile,
} from "@/types/auth";
import type { ApiResponse } from "@/types/common";

/**
 * Auth service adapter.
 * Connects to the backend authentication API when `NEXT_PUBLIC_USE_MOCK_DATA=false`.
 * All auth, session, and password security logic lives in the backend service.
 */
export const authService = {
  async login(payload: LoginRequest): Promise<ApiResponse<AuthSessionResponse>> {
    if (USE_MOCK_DATA) {
      await sleep(350);
      return {
        success: true,
        message: "Signed in (mock preview mode)",
        data: {
          user: {
            id: "usr-demo-1",
            fullName: "Aarav Sharma",
            email: payload.email,
            role: "owner",
            organizationId: "org-1",
            organizationName: "Meridian Supply Co.",
          },
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      };
    }

    return apiClient.post<ApiResponse<AuthSessionResponse>>("/auth/login", payload);
  },

  async register(payload: RegisterRequest): Promise<ApiResponse<{ message: string }>> {
    if (USE_MOCK_DATA) {
      await sleep(400);
      return {
        success: true,
        data: {
          message: `Account preview created for ${payload.email}. Connect backend auth to enable real registration.`,
        },
      };
    }

    return apiClient.post<ApiResponse<{ message: string }>>("/auth/register", payload);
  },

  async logout(): Promise<void> {
    if (USE_MOCK_DATA) {
      await sleep(150);
      return;
    }

    await apiClient.post<void>("/auth/logout");
  },

  async getMe(): Promise<ApiResponse<UserProfile>> {
    if (USE_MOCK_DATA) {
      return {
        success: true,
        data: {
          id: "usr-demo-1",
          fullName: "Aarav Sharma",
          email: "aarav@meridiansupply.in",
          role: "owner",
          organizationId: "org-1",
          organizationName: "Meridian Supply Co.",
        },
      };
    }

    return apiClient.get<ApiResponse<UserProfile>>("/auth/me");
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<ApiResponse<{ message: string }>> {
    if (USE_MOCK_DATA) {
      await sleep(300);
      return {
        success: true,
        data: {
          message: `If an account exists for ${payload.email}, a password reset link will be sent once the backend is connected.`,
        },
      };
    }

    return apiClient.post<ApiResponse<{ message: string }>>("/auth/forgot-password", payload);
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ApiResponse<{ message: string }>> {
    if (USE_MOCK_DATA) {
      await sleep(350);
      return {
        success: true,
        data: {
          message: "Password reset simulated in mock mode.",
        },
      };
    }

    return apiClient.post<ApiResponse<{ message: string }>>("/auth/reset-password", payload);
  },

  async acceptInvite(payload: AcceptInviteRequest): Promise<ApiResponse<{ message: string }>> {
    if (USE_MOCK_DATA) {
      await sleep(350);
      return {
        success: true,
        data: {
          message: `Invitation accepted in mock mode for ${payload.fullName}.`,
        },
      };
    }

    return apiClient.post<ApiResponse<{ message: string }>>("/auth/accept-invite", payload);
  },
};
