import { USE_MOCK_DATA } from "@/lib/constants";
import {
  MOCK_CREDIT_NOTES,
  MOCK_INVOICES,
  MOCK_PAYMENTS,
} from "@/mock-data/billing";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, QueryParams } from "@/types/common";
import type {
  CreateCreditNoteRequest,
  CreateInvoiceRequest,
  CreatePaymentRequest,
  CreditNote,
  InvoiceRow,
  PaymentRecord,
} from "@/types/operations";

export const billingService = {
  async listInvoices(params?: QueryParams): Promise<ApiResponse<InvoiceRow[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_INVOICES };
    }
    return apiClient.get<ApiResponse<InvoiceRow[]>>("/billing/invoices", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createInvoice(payload: CreateInvoiceRequest): Promise<ApiResponse<InvoiceRow>> {
    return apiClient.post<ApiResponse<InvoiceRow>>("/billing/invoices", payload);
  },

  async cancelInvoice(id: string, reason?: string): Promise<ApiResponse<InvoiceRow>> {
    return apiClient.post<ApiResponse<InvoiceRow>>(`/billing/invoices/${id}/cancel`, { reason });
  },

  async listPayments(): Promise<ApiResponse<PaymentRecord[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_PAYMENTS };
    }
    return apiClient.get<ApiResponse<PaymentRecord[]>>("/billing/payments");
  },

  async createPayment(payload: CreatePaymentRequest): Promise<ApiResponse<PaymentRecord>> {
    return apiClient.post<ApiResponse<PaymentRecord>>("/billing/payments", payload);
  },

  async listCreditNotes(): Promise<ApiResponse<CreditNote[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_CREDIT_NOTES };
    }
    return apiClient.get<ApiResponse<CreditNote[]>>("/billing/credit-notes");
  },

  async createCreditNote(payload: CreateCreditNoteRequest): Promise<ApiResponse<CreditNote>> {
    return apiClient.post<ApiResponse<CreditNote>>("/billing/credit-notes", payload);
  },
};
