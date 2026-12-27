import { USE_MOCK_DATA } from "@/lib/constants";
import {
  MOCK_CREDIT_NOTES,
  MOCK_INVOICES,
  MOCK_PAYMENTS,
  type MockInvoiceRow,
} from "@/mock-data/billing";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, QueryParams } from "@/types/common";
import type { CreditNote, PaymentRecord } from "@/types/operations";

export const billingService = {
  async listInvoices(params?: QueryParams): Promise<ApiResponse<MockInvoiceRow[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_INVOICES };
    }
    return apiClient.get<ApiResponse<MockInvoiceRow[]>>("/billing/invoices", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createInvoice(payload: Record<string, unknown>): Promise<ApiResponse<MockInvoiceRow>> {
    return apiClient.post<ApiResponse<MockInvoiceRow>>("/billing/invoices", payload);
  },

  async cancelInvoice(id: string, reason?: string): Promise<ApiResponse<MockInvoiceRow>> {
    return apiClient.post<ApiResponse<MockInvoiceRow>>(`/billing/invoices/${id}/cancel`, { reason });
  },

  async listPayments(): Promise<ApiResponse<PaymentRecord[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_PAYMENTS };
    }
    return apiClient.get<ApiResponse<PaymentRecord[]>>("/billing/payments");
  },

  async createPayment(payload: Record<string, unknown>): Promise<ApiResponse<PaymentRecord>> {
    return apiClient.post<ApiResponse<PaymentRecord>>("/billing/payments", payload);
  },

  async listCreditNotes(): Promise<ApiResponse<CreditNote[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_CREDIT_NOTES };
    }
    return apiClient.get<ApiResponse<CreditNote[]>>("/billing/credit-notes");
  },

  async createCreditNote(payload: Record<string, unknown>): Promise<ApiResponse<CreditNote>> {
    return apiClient.post<ApiResponse<CreditNote>>("/billing/credit-notes", payload);
  },
};
