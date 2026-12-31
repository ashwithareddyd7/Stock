import { USE_MOCK_DATA } from "@/lib/constants";
import {
  MOCK_ADMIN_FEATURE_FLAGS,
  MOCK_ADMIN_LOGS,
  MOCK_ADMIN_ORGANIZATIONS,
  MOCK_ADMIN_PLANS,
  MOCK_ADMIN_SUBSCRIPTIONS,
  MOCK_ADMIN_TICKETS,
} from "@/mock-data/admin";
import { apiClient } from "@/services/api-client";
import type { ApiResponse } from "@/types/common";
import type {
  AdminFeatureFlag,
  AdminLogEntry,
  AdminOrganization,
  AdminPlan,
  AdminSubscription,
  AdminTicket,
} from "@/types/operations";

export const adminService = {
  async getOverview(): Promise<ApiResponse<Record<string, number | string>>> {
    if (USE_MOCK_DATA) {
      return {
        success: true,
        data: {
          activeOrganizations: 148,
          totalUsers: 1284,
          mrr: 642000,
          openTickets: 7,
        },
      };
    }
    return apiClient.get<ApiResponse<Record<string, number | string>>>("/admin/overview");
  },

  async listOrganizations(): Promise<ApiResponse<AdminOrganization[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_ORGANIZATIONS };
    }
    return apiClient.get<ApiResponse<AdminOrganization[]>>("/admin/organizations");
  },

  async listPlans(): Promise<ApiResponse<AdminPlan[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_PLANS };
    }
    return apiClient.get<ApiResponse<AdminPlan[]>>("/admin/plans");
  },

  async listSubscriptions(): Promise<ApiResponse<AdminSubscription[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_SUBSCRIPTIONS };
    }
    return apiClient.get<ApiResponse<AdminSubscription[]>>("/admin/subscriptions");
  },

  async listTickets(): Promise<ApiResponse<AdminTicket[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_TICKETS };
    }
    return apiClient.get<ApiResponse<AdminTicket[]>>("/admin/tickets");
  },

  async listFeatureFlags(): Promise<ApiResponse<AdminFeatureFlag[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_FEATURE_FLAGS };
    }
    return apiClient.get<ApiResponse<AdminFeatureFlag[]>>("/admin/feature-flags");
  },

  async toggleFeatureFlag(key: string, enabled: boolean): Promise<ApiResponse<AdminFeatureFlag>> {
    return apiClient.patch<ApiResponse<AdminFeatureFlag>>("/admin/feature-flags", {
      key,
      enabled,
    });
  },

  async listLogs(): Promise<ApiResponse<AdminLogEntry[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADMIN_LOGS };
    }
    return apiClient.get<ApiResponse<AdminLogEntry[]>>("/admin/logs");
  },
};
