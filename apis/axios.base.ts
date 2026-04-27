/* eslint-disable @typescript-eslint/no-explicit-any */
// Đã loại bỏ import AuthServices để tránh vòng lặp import

import { getCookie } from "@/utils/client/getCookie";
import axios from "axios";
import { Authorization } from "./authorization";
import { FilterQueryStringType, RepositoryPort } from "./ddd/repository.port";
import { filterQueryString } from "@/utils/servers/filterQueryString ";

import { isValidToken } from "@/utils/servers/api";
import {
  AxiosRequestConfig,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

// Helper function to get database ID from Redux store
// This avoids circular dependency by accessing store dynamically
function getSelectedDatabaseId(): string | null {
  try {
    // Access Redux store from window object (set by StoreProvider)
    const store = (window as any).__REDUX_STORE__;
    if (store) {
      const state = store.getState();
      return state?.database?.selectedDatabase?.id || null;
    }
  } catch (error) {
    console.warn("Could not access Redux store:", error);
  }
  return null;
}

export class AxiosService extends Authorization implements RepositoryPort {
  private static instance: AxiosService;
  protected baseUrl: string;

  // Refresh token state management
  private isRefreshing: boolean = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor(baseUrl?: string) {
    super();
    this.baseUrl =
      baseUrl ?? (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  }

  static getInstance(baseUrl?: string): AxiosService {
    this.instance = this.instance ?? new AxiosService(baseUrl);
    return this.instance;
  }

  /**
   * Process queued requests after token refresh completes
   */
  private processQueue(error: any = null, token: string | null = null): void {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    this.failedQueue = [];
  }

  /**
   * Reset refresh state
   */
  private resetRefreshState(): void {
    this.isRefreshing = false;
    this.failedQueue = [];
  }

  async get<T>(url: string): Promise<T> {
    const http = await this._http();
    const response = await http.get<T>(url);
    return response.data;
  }

  async getWithParams<T>(url: string, params: URLSearchParams): Promise<T> {
    const http = await this._http();
    const response = await http.get<T>(url, { params });
    return response.data;
  }

  async getWithFilter<T>(
    url: string,
    filterParams?: FilterQueryStringType,
    extraQueryString?: string,
    regularParams?: Record<string | number | symbol, string | number | boolean>,
  ): Promise<T> {
    const http = await this._http();
    const filterStr = filterQueryString(filterParams ?? []);

    let finalUrl = `${url}${filterStr}`;

    if (regularParams && Object.keys(regularParams).length > 0) {
      const filteredRegularParams = { ...regularParams };
      
      // Remove params that are already in finalUrl to avoid duplication
      Object.keys(filteredRegularParams).forEach(key => {
        if (finalUrl.includes(`${key}=`)) {
          delete (filteredRegularParams as any)[key];
        }
      });

      if (Object.keys(filteredRegularParams).length > 0) {
        const separator = finalUrl.includes("?") ? "&" : "?";
        const stringifiedParams: Record<string, string> = Object.fromEntries(
          Object.entries(filteredRegularParams).map(([key, value]) => [
            String(key),
            String(value),
          ]),
        );
        const regularQueryString = new URLSearchParams(
          stringifiedParams,
        ).toString();
        finalUrl += `${separator}${regularQueryString}`;
      }
    }

    if (extraQueryString) {
      // Nếu đã có dấu ? thì nối bằng &, ngược lại nối bằng ?
      const hasQuery = finalUrl.includes("?");
      finalUrl += hasQuery ? `&${extraQueryString}` : `?${extraQueryString}`;
    }

    const response = await http.get<T>(finalUrl);
    return response.data;
  }

  async post<T, FromData>(
    url: string,
    data: FromData,
    config?: { headers?: AxiosRequestConfig["headers"] } | any,
  ): Promise<T> {
    const http = await this._http();
    const response = await http.post<T>(url, data, config);
    return response.data;
  }

  async put<T, FromData>(url: string, data: FromData): Promise<T> {
    const http = await this._http();
    const response = await http.put<T>(url, data);
    return response.data;
  }

  async patch<T, FromData>(url: string, data: FromData): Promise<T> {
    const http = await this._http();
    const response = await http.patch<T>(url, data);
    return response.data;
  }

  async delete<T, FromData = any>(url: string, data?: FromData): Promise<T> {
    const http = await this._http();
    const response = await http.delete<T>(url, { data });
    return response.data;
  }

  protected async _http(): Promise<AxiosInstance> {
    const http = axios.create({
      baseURL: this.baseUrl,
      withCredentials: true,
    });

    http.interceptors.request.use(
      async (
        config: InternalAxiosRequestConfig,
      ): Promise<InternalAxiosRequestConfig> => {
        const token = getCookie("accessToken");
        const headers = (config.headers as any) || {};

        // Set default headers
        headers.Accept = "application/json";

        // Add x-database-id header from Redux store
        const databaseId = getSelectedDatabaseId();
        if (databaseId) {
          headers["x-database-id"] = databaseId;
        }

        // Add x-lang header from NEXT_LOCALE cookie
        const locale = getCookie("NEXT_LOCALE") || "vi";
        headers["x-lang"] = locale;

        // Attach access token if available
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        } else if (isValidToken(this.token)) {
          // Fallback to the token in the Authorization class if no cookie
          headers.Authorization = `Bearer ${this.token}`;
        }

        config.headers = headers;
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // Response interceptor: Handle 401 errors and refresh token
    http.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        // Case 1: Refresh token API failed
        if (
          error.config?.url?.includes("/auth/refresh-token") &&
          error.response?.status === 401
        ) {
          // Refresh token expired or invalid - clear and logout
          console.log("Refresh token expired, redirecting to login...");

          // Clear access token cookie
          document.cookie = "accessToken=; Max-Age=0; path=/;";

          // Reset refresh state
          this.resetRefreshState();

          // Dispatch unauthorized event
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("unauthorized", {
                detail: { message: "Session expired. Please login again." },
              }),
            );
          }

          return Promise.reject(error);
        }

        // Case 2: No response (network error, timeout, etc.)
        if (!error.response) {
          console.error("Network error:", error.message);
          return Promise.reject(error);
        }

        // Case 3: Access token expired (401) - Try refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          // KHÔNG refresh nếu đang call các API authentication
          // Các endpoint này trả về 401 là do credentials sai, không phải do token hết hạn
          const isAuthEndpoint =
            originalRequest.url?.includes("/auth/login") ||
            originalRequest.url?.includes("/auth/register") ||
            originalRequest.url?.includes("/auth/forgot-password") ||
            originalRequest.url?.includes("/auth/reset-password") ||
            originalRequest.url?.includes("/auth/google/callback");

          if (isAuthEndpoint) {
            console.log(
              "Authentication endpoint returned 401 - not refreshing token",
            );
            return Promise.reject(error); // Reject ngay, không refresh
          }

          // Mark this request as retried to prevent infinite loops
          originalRequest._retry = true;

          // If already refreshing, queue this request
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return http(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          // Start refresh process
          this.isRefreshing = true;

          try {
            // RefreshToken được tự động gửi qua HttpOnly cookie (withCredentials: true)
            const { data } = await axios.post<{
              accessToken: string;
            }>(
              `${this.baseUrl}/auth/refresh-token`,
              {}, // Empty body - refresh token sent via cookie
              {
                withCredentials: true,
                timeout: 10000, // 10s timeout
              },
            );

            // Validate response
            if (!data?.accessToken) {
              throw new Error("Invalid refresh response: missing accessToken");
            }

            const newAccessToken = data.accessToken;

            // Clear old access token cookie
            document.cookie = "accessToken=; Max-Age=0; path=/;";

            // Set new access token cookie
            this.setCookieSecurely("accessToken", newAccessToken);

            // Update header for original request
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            // Process all queued requests with new token
            this.processQueue(null, newAccessToken);

            // Reset refresh state
            this.isRefreshing = false;

            console.log("Token refreshed successfully");

            // Retry original request
            return http(originalRequest);
          } catch (refreshError: any) {
            // Refresh failed - logout user
            this.processQueue(refreshError, null);
            this.resetRefreshState();

            console.error("Refresh token failed:", refreshError);

            // Clear tokens
            document.cookie = "accessToken=; Max-Age=0; path=/;";

            // Dispatch unauthorized event
            if (typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent("unauthorized", {
                  detail: {
                    message: "Failed to refresh token. Please login again.",
                  },
                }),
              );
            }

            return Promise.reject(refreshError);
          }
        }

        // Case 4: Other 401 errors (already retried)
        if (error.response?.status === 401) {
          const message =
            error.response?.data?.message ||
            "Unauthorized access. Please login again.";

          // Dispatch custom event for unauthorized errors
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("unauthorized", {
                detail: { message },
              }),
            );
          }
        }

        return Promise.reject(error);
      },
    );

    return http;
  }
  /**
   * Helper method to set access token cookie securely
   * Note: Refresh token is managed by backend via HttpOnly cookie
   */
  private setCookieSecurely(name: string, value: string): void {
    // Access token expiration: 15 minutes (short-lived for security)
    const maxAge = 15 * 60; // 15 minutes in seconds

    // Determine if we're in production (HTTPS)
    const isProduction =
      typeof window !== "undefined" && window.location.protocol === "https:";
    const secureFlag = isProduction ? "Secure;" : "";

    // Set cookie with appropriate security flags
    document.cookie = `${name}=${value}; Max-Age=${maxAge}; path=/; ${secureFlag} SameSite=Strict`;

    // Update the token in the instance if it's the access token
    if (name === "accessToken") {
      this.token = value;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.post("/auth/logout", {});
    } catch (error) {
      console.error("Logout API failed", error);
    } finally {
      document.cookie = "accessToken=; Max-Age=0; path=/;";
      // window.location.href = "/login";
    }
  }

  /**
   * Helper to get database path prefix (e.g., /697b765986b96c79e7cd1234)
   */
  protected getDatabasePathPrefix(): string {
    const databaseId = getSelectedDatabaseId();
    return databaseId ? `/${databaseId}` : "";
  }
}
