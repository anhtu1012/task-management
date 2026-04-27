/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "./axios.base";

export interface Database {
  id: string;
  name: string;
  displayName: string;
  description: string;
  userId: string;
  isActive: boolean;
  icon: string;
  settings: {
    defaultLanguage: string;
    timezone: string;
    dateFormat: string;
  };
  tags: any[];
  collectionsCount: number;
  dataCount: number;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export interface DatabaseResponse {
  data: Database[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class DatabaseApi extends AxiosService {
  protected readonly basePath = "/databases";

  async getDatabases(params?: any): Promise<DatabaseResponse> {
    return this.getWithFilter<DatabaseResponse>(
      `${this.basePath}`,
      [],
      "",
      params,
    );
  }

  async importDatabase(file: File | Blob, payload?: string): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);
    if (payload) {
      formData.append("payload", payload);
    }

    return this.post(`${this.basePath}/import`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  }
}

export const databaseApi = new DatabaseApi();
