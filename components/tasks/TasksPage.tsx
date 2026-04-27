"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import { Task, TaskViewMode } from "@/types/task";
import { TaskService } from "@/services/task.service";
import {
  LayoutGrid,
  List,
  KanbanSquare,
  Plus,
  Search,
  Activity,
  Loader2,
} from "lucide-react";
import KanbanBoard from "./KanbanBoard";
import TaskCardView from "./TaskCardView";
import TaskTableView from "./TaskTableView";
import TaskDetailModal from "./TaskDetailModal";
import CreateTaskModal from "./CreateTaskModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import GanttView from "./GanttView";
import { useCategories } from "@/hooks/useCategories";

export default function TasksPage() {
  const dispatch = useDispatch();
  const tasks = useSelector((state: RootState) => state.tasks.tasks);
  const loading = useSelector((state: RootState) => state.tasks.loading);
  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const categories = categoriesQuery.data?.data || [];

  const [viewMode, setViewMode] = useState<TaskViewMode>("kanban");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    TaskService.fetchTasks(dispatch);
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchCat =
        filterCategory === "all" || t.category === filterCategory;
      const matchQuery = t.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [tasks, filterCategory, searchQuery]);

  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
  }, []);

  const handleDragEnd = useCallback(
    async (taskId: string, newStatus: string) => {
      try {
        await TaskService.updateTask(dispatch, taskId, {
          status: newStatus,
        });
      } catch (error) {
        console.error("Failed to move task:", error);
      }
    },
    [dispatch],
  );

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex flex-col gap-6 h-full overflow-hidden px-6 py-8">
          {/* HEADER */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">Công việc</h1>
              <span className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                {filteredTasks.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowCreateModal(true)}
                className="gap-2"
              >
                <Plus size={16} /> Tạo Task
              </Button>

              <div className="flex items-center rounded-lg border border-border bg-card p-1">
                <Button
                  variant={viewMode === "kanban" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("kanban")}
                  className="gap-2 h-8"
                >
                  <KanbanSquare size={16} />
                  <span className="hidden sm:inline">Kanban</span>
                </Button>
                <Button
                  variant={viewMode === "cards" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("cards")}
                  className="gap-2 h-8"
                >
                  <LayoutGrid size={16} />
                  <span className="hidden sm:inline">Cards</span>
                </Button>
                <Button
                  variant={viewMode === "table" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                  className="gap-2 h-8"
                >
                  <List size={16} />
                  <span className="hidden sm:inline">Table</span>
                </Button>
                <Button
                  variant={viewMode === "gantt" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("gantt")}
                  className="gap-2 h-8"
                >
                  <Activity size={16} />
                  <span className="hidden sm:inline">Gantt</span>
                </Button>
              </div>
            </div>
          </div>

          {/* FILTER BAR */}
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Tìm trong trang này..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={filterCategory}
              onValueChange={(v) => setFilterCategory(v)}
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* CONTENT AREA */}
          <div className="flex-1 overflow-hidden min-w-0">
            {viewMode === "kanban" && (
              <KanbanBoard
                tasks={filteredTasks}
                onTaskClick={handleTaskClick}
                onDragEnd={handleDragEnd}
              />
            )}
            {viewMode === "cards" && (
              <TaskCardView
                tasks={filteredTasks}
                onTaskClick={handleTaskClick}
              />
            )}
            {viewMode === "table" && (
              <TaskTableView
                tasks={filteredTasks}
                onTaskClick={handleTaskClick}
              />
            )}
            {viewMode === "gantt" && (
              <GanttView tasks={filteredTasks} onTaskClick={handleTaskClick} />
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
      {showCreateModal && (
        <CreateTaskModal onClose={() => setShowCreateModal(false)} />
      )}

      {/* LOADING OVERLAY */}
      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-card border shadow-2xl">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-sm font-bold text-foreground animate-pulse uppercase tracking-widest">
              Đang xử lý...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
