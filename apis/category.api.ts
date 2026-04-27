/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "./axios.base";

export interface CreateCategoryDto {
  name: string;
  color: string;
  description: string;
}

export interface CategoryResponse {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class CategoryApi extends AxiosService {
  protected get basePath() {
    return `${this.getDatabasePathPrefix()}/categories`;
  }

  async getCategories(params?: any): Promise<CategoryResponse> {
    return this.getWithFilter<CategoryResponse>(
      `${this.basePath}`,
      [],
      "",
      params,
    );
  }

  async createCategory(data: CreateCategoryDto): Promise<any> {
    return this.post(`${this.basePath}`, data);
  }

  async updateCategory(id: string, data: CreateCategoryDto): Promise<any> {
    return this.put(`${this.basePath}/${id}`, data);
  }

  async hardDeleteCategory(id: string): Promise<any> {
    return this.delete(`${this.basePath}/${id}/hard`);
  }
}

export const categoryApi = new CategoryApi();
