/* eslint-disable @typescript-eslint/no-explicit-any */
import { taskApi } from "@/apis/task.api";
import {
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  setLoading,
} from "@/redux/store/slices/taskSlice";
import { AppDispatch } from "@/redux/store";
import { TaskCreatePayload } from "@/types/task";

export class TaskService {
  static async fetchTasks(
    dispatch: AppDispatch,
    params: any = { page: 1, limit: 10, populate: true },
  ) {
    dispatch(setLoading(true));
    try {
      const response = await taskApi.getTasks(params);
      dispatch(setTasks(response));
      return response;
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }

  static async createTask(dispatch: AppDispatch, data: TaskCreatePayload) {
    dispatch(setLoading(true));
    try {
      const response = await taskApi.createTask(data);
      dispatch(addTask(response));
      return response;
    } catch (error) {
      console.error("Failed to create task:", error);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }

  static async updateTask(
    dispatch: AppDispatch,
    id: string,
    data: Partial<TaskCreatePayload>,
  ) {
    dispatch(setLoading(true));
    try {
      const response = await taskApi.updateTask(id, data);
      dispatch(updateTask(response));
      return response;
    } catch (error) {
      console.error("Failed to update task:", error);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }

  static async hardDeleteTask(dispatch: AppDispatch, id: string) {
    dispatch(setLoading(true));
    try {
      await taskApi.hardDeleteTask(id);
      dispatch(deleteTask(id));
    } catch (error) {
      console.error("Failed to delete task:", error);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
}
