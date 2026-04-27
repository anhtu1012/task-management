/* eslint-disable @typescript-eslint/no-explicit-any */
import { categoryApi, CreateCategoryDto } from "@/apis/category.api";

import { AppDispatch } from "@/redux/store";

export class CategoryService {
  static async fetchCategories(dispatch: AppDispatch, params?: any) {
    try {
      const response = await categoryApi.getCategories(params);
      return response;
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      throw error;
    }
  }

  static async createCategory(dispatch: AppDispatch, data: CreateCategoryDto) {
    try {
      const response = await categoryApi.createCategory(data);
      return response;
    } catch (error) {
      console.error("Failed to create category:", error);
      throw error;
    }
  }

  static async updateCategory(
    dispatch: AppDispatch,
    id: string,
    data: CreateCategoryDto,
  ) {
    try {
      const response = await categoryApi.updateCategory(id, data);
      return response;
    } catch (error) {
      console.error("Failed to update category:", error);
      throw error;
    }
  }

  static async hardDeleteCategory(dispatch: AppDispatch, id: string) {
    try {
      await categoryApi.hardDeleteCategory(id);
    } catch (error) {
      console.error("Failed to delete category:", error);
      throw error;
    }
  }
}
