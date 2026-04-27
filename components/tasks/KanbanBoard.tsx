"use client";

import React, { useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Expand,
  Paperclip,
  PlayCircle,
} from "lucide-react";
import { Category, Priority, Status, Task } from "@/types/task";

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDragEnd: (taskId: string, newStatus: string) => void;
}

function daysUntil(dateStr: string) {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
  });
}

// Helper to get ID from object or string
const getId = (
  val: string | Category | Priority | Status | undefined | null,
) => (typeof val === "string" ? val : (val as { _id: string })?._id);

export default function KanbanBoard({ tasks, onTaskClick, onDragEnd }: Props) {
  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetStatus, setDropTargetStatus] = useState<string | null>(null);

  // Helper function to strip HTML tags
  const stripHtml = (html: string) => {
    if (typeof document === "undefined") return html;
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    if (dropTargetStatus !== status) {
      setDropTargetStatus(status);
    }
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) {
      onDragEnd(id, status);
    }
    setDraggedTaskId(null);
    setDropTargetStatus(null);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDropTargetStatus(null);
  };

  const sortedStatuses = [...statuses].sort(
    (a, b) => (a.columnOrder || 0) - (b.columnOrder || 0),
  );
  const gridCols = Math.min(sortedStatuses.length, 4);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${gridCols} gap-4`}
    >
      {sortedStatuses.map((status) => {
        const colTasks = tasks.filter((t) => getId(t.status) === status._id);
        const isDropTarget = dropTargetStatus === status._id;
        const color = status.color;

        const getColIcon = (status: Status) => {
          const name = status.name?.toLowerCase() || "";
          if (name.includes("đang thực hiện") || name.includes("in progress"))
            return PlayCircle;
          if (name.includes("đang review") || name.includes("review"))
            return Expand;
          if (name.includes("hoàn thành") || name.includes("done"))
            return CheckCircle2;
          return AlertCircle;
        };

        const ColIcon = getColIcon(status);

        return (
          <div
            key={status._id}
            className="flex flex-col rounded-xl border border-border bg-card"
            onDragOver={(e) => handleDragOver(e, status._id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, status._id)}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <ColIcon size={16} style={{ color }} />
                <span className="font-semibold text-foreground text-sm">
                  {status.name}
                </span>
              </div>
              <span className="flex items-center justify-center h-5 w-5 rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                {colTasks.length}
              </span>
            </div>

            <div
              className={`flex-1 p-3 space-y-3 min-h-[500px] transition-colors ${
                isDropTarget ? "bg-accent/50" : ""
              }`}
            >
              {colTasks.map((task) => {
                const days = daysUntil(task.deadline);
                const currentStatusName = (
                  typeof task.status === "string" ? "" : task.status?.name || ""
                ).toLowerCase();
                const isUrgent =
                  days <= 1 &&
                  !currentStatusName.includes("hoàn thành") &&
                  !currentStatusName.includes("done");

                let subtaskDone = 0;
                if (task.subtasks) {
                  subtaskDone = task.subtasks.filter((s) => s.completed).length;
                }

                const category = categories.find(
                  (c) => c._id === getId(task.category),
                );
                const priority = priorities.find(
                  (p) => p._id === getId(task.priority),
                );

                return (
                  <div
                    key={task._id}
                    className={`group flex flex-col p-4 rounded-lg border border-border bg-card hover:shadow-lg transition-all cursor-pointer border-t-4 ${
                      draggedTaskId === task._id ? "opacity-50 scale-95" : ""
                    }`}
                    style={{ borderTopColor: priority?.color || "#94a3b8" }}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task._id)}
                    onDragEnd={() => setDraggedTaskId(null)}
                    onClick={() => onTaskClick(task)}
                  >
                    <div className="flex flex-wrap gap-2 mb-3">
                      {category && (
                        <span
                          className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: category.color + "20",
                            color: category.color,
                          }}
                        >
                          {category.name}
                        </span>
                      )}
                      {priority && (
                        <span
                          className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: priority.color + "20",
                            color: priority.color,
                          }}
                        >
                          {priority.name}
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {task.title}
                    </h4>

                    <div className="flex-1">
                      {task.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {stripHtml(task.description).substring(0, 100) +
                            (stripHtml(task.description).length > 100
                              ? "..."
                              : "")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-border">
                      <div
                        className={`flex items-center gap-1 text-xs font-medium ${
                          isUrgent
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        <Calendar size={13} />
                        {days < 0 &&
                        !currentStatusName.includes("hoàn thành") &&
                        !currentStatusName.includes("done")
                          ? `Quá hạn ${Math.abs(days)}d`
                          : formatDate(task.deadline)}
                      </div>

                      <div className="flex items-center gap-2">
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div
                            className={`flex items-center gap-1 text-xs font-medium ${
                              subtaskDone === task.subtasks.length
                                ? "text-green-600 dark:text-green-400"
                                : "text-muted-foreground"
                            }`}
                          >
                            <CheckSquare size={14} />
                            {subtaskDone}/{task.subtasks.length}
                          </div>
                        )}
                        {task.attachments && task.attachments.length > 0 && (
                          <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                            <Paperclip size={14} />
                            {task.attachments.length}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {colTasks.length === 0 && (
                <div className="flex items-center justify-center h-32 border-2 border-dashed border-border rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Kéo thả task vào đây
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
