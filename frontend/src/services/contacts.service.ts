import { USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_CUSTOMERS, MOCK_SUPPLIERS } from "@/mock-data/contacts";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, QueryParams } from "@/types/common";
import type { Customer, Supplier } from "@/types/operations";

export const contactsService = {
  async listSuppliers(params?: QueryParams): Promise<ApiResponse<Supplier[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_SUPPLIERS };
    }
    return apiClient.get<ApiResponse<Supplier[]>>("/suppliers", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createSupplier(payload: Omit<Supplier, "id">): Promise<ApiResponse<Supplier>> {
    return apiClient.post<ApiResponse<Supplier>>("/suppliers", payload);
  },

  async updateSupplier(id: string, payload: Partial<Omit<Supplier, "id">>): Promise<ApiResponse<Supplier>> {
    return apiClient.patch<ApiResponse<Supplier>>(`/suppliers/${id}`, payload);
  },

  async removeSupplier(id: string): Promise<void> {
    await apiClient.delete<void>(`/suppliers/${id}`);
  },

  async listCustomers(params?: QueryParams): Promise<ApiResponse<Customer[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_CUSTOMERS };
    }
    return apiClient.get<ApiResponse<Customer[]>>("/customers", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createCustomer(payload: Omit<Customer, "id">): Promise<ApiResponse<Customer>> {
    return apiClient.post<ApiResponse<Customer>>("/customers", payload);
  },

  async updateCustomer(id: string, payload: Partial<Omit<Customer, "id">>): Promise<ApiResponse<Customer>> {
    return apiClient.patch<ApiResponse<Customer>>(`/customers/${id}`, payload);
  },

  async removeCustomer(id: string): Promise<void> {
    await apiClient.delete<void>(`/customers/${id}`);
  },
};
