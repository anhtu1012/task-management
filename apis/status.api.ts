/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "./axios.base";

export interface CreateStatusDto {
  name: string;
  color: string;
  description: string;
}

export interface StatusResponse {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class StatusApi extends AxiosService {
  protected get basePath() {
    return `${this.getDatabasePathPrefix()}/statuses`;
  }

  async getStatuses(params?: any): Promise<StatusResponse> {
    return this.getWithFilter<StatusResponse>(
      `${this.basePath}`,
      [],
      "",
      params,
    );
  }

  async createStatus(data: CreateStatusDto): Promise<any> {
    return this.post(`${this.basePath}`, data);
  }

  async updateStatus(id: string, data: CreateStatusDto): Promise<any> {
    return this.put(`${this.basePath}/${id}`, data);
  }

  async hardDeleteStatus(id: string): Promise<any> {
    return this.delete(`${this.basePath}/${id}/hard`);
  }
}

export const statusApi = new StatusApi();
