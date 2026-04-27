/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "./axios.base";
import { Task, TaskCreatePayload } from "@/types/task";

export interface TaskResponse {
  data: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class TaskApi extends AxiosService {
  protected get basePath() {
    return `${this.getDatabasePathPrefix()}/task`;
  }

  async getTasks(params?: any): Promise<TaskResponse> {
    return this.getWithFilter<TaskResponse>(`${this.basePath}`, [], "", params);
  }

  async createTask(data: TaskCreatePayload): Promise<Task> {
    return this.post(`${this.basePath}`, data);
  }

  async updateTask(
    id: string,
    data: Partial<TaskCreatePayload>,
  ): Promise<Task> {
    return this.patch(`${this.basePath}/${id}`, data);
  }

  async hardDeleteTask(id: string): Promise<any> {
    return this.delete(`${this.basePath}/${id}/hard`);
  }
}

export const taskApi = new TaskApi();
