import { SAMPLE_ORGANIZATIONS, USE_MOCK_DATA } from "@/lib/constants";
import {
  MOCK_AUTOMATION_RULES,
  MOCK_NOTIFICATIONS,
  MOCK_RETURNS,
} from "@/mock-data/operations";
import { apiClient } from "@/services/api-client";
import type { ApiResponse } from "@/types/common";
import type {
  AutomationRule,
  CreateReturnRequest,
  InviteMemberRequest,
  InviteMemberResponse,
  OrganizationInvite,
  NotificationItem,
  OrganizationSettings,
  ReturnRecord,
} from "@/types/operations";

export const operationsService = {
  async listReturns(): Promise<ApiResponse<ReturnRecord[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_RETURNS };
    }
    return apiClient.get<ApiResponse<ReturnRecord[]>>("/returns");
  },

  async createReturn(payload: CreateReturnRequest): Promise<ApiResponse<ReturnRecord>> {
    return apiClient.post<ApiResponse<ReturnRecord>>("/returns", payload);
  },

  async completeReturn(id: string): Promise<ApiResponse<ReturnRecord>> {
    return apiClient.post<ApiResponse<ReturnRecord>>(`/returns/${id}/complete`);
  },

  async listAutomationRules(): Promise<ApiResponse<AutomationRule[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_AUTOMATION_RULES };
    }
    return apiClient.get<ApiResponse<AutomationRule[]>>("/automation/rules");
  },

  async createAutomationRule(payload: Omit<AutomationRule, "id">): Promise<ApiResponse<AutomationRule>> {
    return apiClient.post<ApiResponse<AutomationRule>>("/automation/rules", payload);
  },

  async updateAutomationRule(
    id: string,
    payload: Partial<Omit<AutomationRule, "id">>
  ): Promise<ApiResponse<AutomationRule>> {
    return apiClient.patch<ApiResponse<AutomationRule>>(`/automation/rules/${id}`, payload);
  },

  async removeAutomationRule(id: string): Promise<void> {
    await apiClient.delete<void>(`/automation/rules/${id}`);
  },

  async listNotifications(): Promise<ApiResponse<NotificationItem[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_NOTIFICATIONS };
    }
    return apiClient.get<ApiResponse<NotificationItem[]>>("/notifications");
  },

  async listInvites(): Promise<ApiResponse<OrganizationInvite[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: [] };
    }
    return apiClient.get<ApiResponse<OrganizationInvite[]>>("/settings/organization/invites");
  },

  async markNotificationRead(id: string): Promise<ApiResponse<NotificationItem>> {
    return apiClient.patch<ApiResponse<NotificationItem>>(`/notifications/${id}/read`);
  },

  async listOrganizations(): Promise<ApiResponse<typeof SAMPLE_ORGANIZATIONS>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: SAMPLE_ORGANIZATIONS };
    }
    return apiClient.get<ApiResponse<typeof SAMPLE_ORGANIZATIONS>>("/organizations");
  },

  async switchOrganization(organizationId: string): Promise<ApiResponse<{ activeOrganizationId: string }>> {
    return apiClient.post<ApiResponse<{ activeOrganizationId: string }>>("/organizations/switch", {
      organizationId,
    });
  },

  async getOrganizationSettings(): Promise<ApiResponse<OrganizationSettings>> {
    if (USE_MOCK_DATA) {
      return {
        success: true,
        data: {
          name: "Meridian Supply Co.",
          gstin: "29AAACM1234F1Z2",
          currency: "INR",
        },
      };
    }
    return apiClient.get<ApiResponse<OrganizationSettings>>("/settings/organization");
  },

  async updateOrganizationSettings(
    payload: Partial<OrganizationSettings>
  ): Promise<ApiResponse<OrganizationSettings>> {
    return apiClient.patch<ApiResponse<OrganizationSettings>>("/settings/organization", payload);
  },

  async inviteMember(payload: InviteMemberRequest): Promise<ApiResponse<InviteMemberResponse>> {
    return apiClient.post<ApiResponse<InviteMemberResponse>>("/settings/organization/invites", payload);
  },
};
