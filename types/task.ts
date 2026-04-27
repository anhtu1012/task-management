export interface Category {
  _id: string;
  name: string;
  color: string;
  description: string;
}

export interface Priority {
  _id: string;
  name: string;
  color: string;
  description: string;
  level: number;
}

export interface Status {
  _id: string;
  name: string;
  color: string;
  description: string;
  columnOrder: number;
}

export interface Subtask {
  _id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface FileAttachment {
  _id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Task {
  _id: string;
  _collection?: string;
  databaseId?: string;
  userId?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  __v?: number;
  title: string;
  description: string;
  category: Category | string;
  assignedDate: string;
  deadline: string;
  status: Status | string;
  priority: Priority | string;
  notes: string;
  attachments: FileAttachment[];
  subtasks: Subtask[];
  dependencies: string[];
}

export interface TaskCreatePayload {
  title: string;
  description: string;
  category: string;
  assignedDate: string;
  deadline: string;
  status: string;
  priority: string;
  notes: string;
  attachments: FileAttachment[];
  subtasks: Subtask[];
  dependencies: string[];
}

export type TaskViewMode = "kanban" | "cards" | "table" | "gantt";
export type CalendarViewMode = "month" | "week";
