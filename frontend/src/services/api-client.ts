import { API_BASE_URL } from "@/lib/constants";
import type { ApiError } from "@/types/common";

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: Record<string, string[]>;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiClientError";
    this.status = error.status;
    this.code = error.code;
    this.details = error.details;
  }
}

export function getUserFacingMessage(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;

  const message = value.trim();
  if (
    !message ||
    /^(undefined|null)$/i.test(message) ||
    /\bundefined\b/i.test(message) ||
    /(?:^|\r?\n)\s*(?:[A-Za-z]*Error:|\s*at\s+)/.test(message)
  ) {
    return fallback;
  }

  return message;
}

export function requireResponseMessage(value: unknown): string {
  const message = getUserFacingMessage(value, "");
  if (!message) {
    throw new Error("The server returned an incomplete response.");
  }
  return message;
}

export function getUserFacingErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof TypeError && error.message === "Failed to fetch") {
    return "Unable to connect to the server. Check your connection and try again.";
  }

  if (error instanceof ApiClientError) {
    return getUserFacingMessage(error.message, fallback);
  }

  return fallback;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const normalizedBase = API_BASE_URL.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, params, headers, ...rest } = options;

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code: string | undefined;
    let details: Record<string, string[]> | undefined;

    try {
      const errorBody = (await response.json()) as Partial<ApiError>;
      if (errorBody.message) message = errorBody.message;
      code = errorBody.code;
      details = errorBody.details;
    } catch {
      // Response body was not JSON; retain default message
    }

    throw new ApiClientError({
      status: response.status,
      message,
      code,
      details,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
