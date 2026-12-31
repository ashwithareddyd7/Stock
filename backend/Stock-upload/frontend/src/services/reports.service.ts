import { API_BASE_URL, USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_DASHBOARD_DATA, MOCK_RECENT_ACTIVITIES } from "@/mock-data/dashboard";
import { apiClient } from "@/services/api-client";
import type { ActivityItem, ApiResponse } from "@/types/common";
import type { DashboardReportData } from "@/types/sales";

export type ReportExportType = "valuation" | "low-stock" | "sales" | "gst" | "ledger";

export const reportsService = {
  async getDashboardOverview(): Promise<ApiResponse<DashboardReportData>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_DASHBOARD_DATA };
    }
    return apiClient.get<ApiResponse<DashboardReportData>>("/reports/dashboard");
  },

  async getRecentActivity(): Promise<ApiResponse<ActivityItem[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_RECENT_ACTIVITIES };
    }
    return apiClient.get<ApiResponse<ActivityItem[]>>("/reports/activity");
  },

  getExportUrl(type: ReportExportType): string {
    const normalizedBase = API_BASE_URL.replace(/\/$/, "");
    return `${normalizedBase}/reports/export?type=${encodeURIComponent(type)}`;
  },
};
