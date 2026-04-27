/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "./axios.base";

export interface CreatePriorityDto {
  name: string;
  color: string;
  description: string;
  level: number;
}

export interface PriorityResponse {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class PriorityApi extends AxiosService {
  protected get basePath() {
    return `${this.getDatabasePathPrefix()}/priorities`;
  }

  async getPriorities(params?: any): Promise<PriorityResponse> {
    return this.getWithFilter<PriorityResponse>(
      `${this.basePath}`,
      [],
      "",
      params,
    );
  }

  async createPriority(data: CreatePriorityDto): Promise<any> {
    return this.post(`${this.basePath}`, data);
  }

  async updatePriority(id: string, data: CreatePriorityDto): Promise<any> {
    return this.put(`${this.basePath}/${id}`, data);
  }

  async hardDeletePriority(id: string): Promise<any> {
    return this.delete(`${this.basePath}/${id}/hard`);
  }
}

export const priorityApi = new PriorityApi();
