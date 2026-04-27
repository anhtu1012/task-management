import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Task, Subtask, Status } from "@/types/task";

interface TaskState {
  tasks: Task[];
  loading: boolean;
  initialized: boolean;
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  initialized: false,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    initializeTasks(state) {
      if (!state.initialized) {
        state.tasks = [];
        state.initialized = true;
      }
    },
    setTasks(state, action: PayloadAction<{ data: Task[]; total: number }>) {
      state.tasks = action.payload.data;
      state.initialized = true;
    },
    addTask(state, action: PayloadAction<Task>) {
      state.tasks.unshift(action.payload);
    },
    updateTask(state, action: PayloadAction<Partial<Task> & { _id: string }>) {
      const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
      if (idx !== -1) {
        state.tasks[idx] = {
          ...state.tasks[idx],
          ...action.payload,
          updatedAt: new Date().toISOString(),
        };
      }
    },
    deleteTask(state, action: PayloadAction<string>) {
      state.tasks = state.tasks.filter((t) => t._id !== action.payload);
    },
    moveTask(
      state,
      action: PayloadAction<{ taskId: string; newStatus: string | Status }>,
    ) {
      const task = state.tasks.find((t) => t._id === action.payload.taskId);
      if (task) {
        task.status = action.payload.newStatus;
        task.updatedAt = new Date().toISOString();
      }
    },
    addSubtask(
      state,
      action: PayloadAction<{ taskId: string; subtask: Subtask }>,
    ) {
      const task = state.tasks.find((t) => t._id === action.payload.taskId);
      if (task) {
        task.subtasks.push(action.payload.subtask);
        task.updatedAt = new Date().toISOString();
      }
    },
    toggleSubtask(
      state,
      action: PayloadAction<{ taskId: string; subtaskId: string }>,
    ) {
      const task = state.tasks.find((t) => t._id === action.payload.taskId);
      if (task) {
        const sub = task.subtasks.find(
          (s) => s._id === action.payload.subtaskId,
        );
        if (sub) {
          sub.completed = !sub.completed;
          task.updatedAt = new Date().toISOString();
        }
      }
    },
    deleteSubtask(
      state,
      action: PayloadAction<{ taskId: string; subtaskId: string }>,
    ) {
      const task = state.tasks.find((t) => t._id === action.payload.taskId);
      if (task) {
        task.subtasks = task.subtasks.filter(
          (s) => s._id !== action.payload.subtaskId,
        );
        task.updatedAt = new Date().toISOString();
      }
    },
  },
});

export const {
  setLoading,
  initializeTasks,
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  moveTask,
  addSubtask,
  toggleSubtask,
  deleteSubtask,
} = taskSlice.actions;

export default taskSlice.reducer;
