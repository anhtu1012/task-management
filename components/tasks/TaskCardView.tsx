"use client";

import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";
import { Category, Priority, Status, Task } from "@/types/task";
import { Calendar, CheckSquare, Paperclip } from "lucide-react";

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

function daysUntil(dateStr: string) {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

// Helper to get ID from object or string
const getId = (
  val: string | Category | Priority | Status | undefined | null,
) => (typeof val === "string" ? val : (val as { _id: string })?._id);

export default function TaskCardView({ tasks, onTaskClick }: Props) {
  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  // Helper function to strip HTML tags
  const stripHtml = (html: string) => {
    if (typeof document === "undefined") return html;
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {tasks.map((task) => {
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

        const category = categories.find((c) => c._id === getId(task.category));
        const priority = priorities.find((p) => p._id === getId(task.priority));
        const status = statuses.find((s) => s._id === getId(task.status));

        // Border color based on priority
        const borderColor = priority?.color || "#94a3b8";

        // Strip HTML and truncate description
        const plainDescription = task.description
          ? stripHtml(task.description)
          : "";
        const truncatedDesc =
          plainDescription.length > 120
            ? plainDescription.substring(0, 120) + "..."
            : plainDescription;

        return (
          <div
            key={task._id}
            className={`group flex flex-col p-4 rounded-lg border border-border bg-card hover:shadow-lg transition-all cursor-pointer border-t-4`}
            style={{ borderTopColor: borderColor }}
            onClick={() => onTaskClick(task)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-wrap gap-2">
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
              {status && (
                <span
                  className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: status.color + "20",
                    color: status.color,
                  }}
                >
                  {status.name}
                </span>
              )}
            </div>

            <h4 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors text-sm">
              {task.title}
            </h4>

            <div className="flex-1">
              {truncatedDesc && (
                <p className="text-xs text-muted-foreground line-clamp-3">
                  {truncatedDesc}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-border">
              <div
                className={`flex items-center gap-1 text-[10px] font-medium ${
                  isUrgent ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                <Calendar size={12} />
                {new Date(task.deadline).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </div>

              <div className="flex items-center gap-2">
                {task.subtasks && task.subtasks.length > 0 && (
                  <div
                    className={`flex items-center gap-1 text-[10px] font-medium ${
                      subtaskDone === task.subtasks.length
                        ? "text-green-600 dark:text-green-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    <CheckSquare size={12} />
                    {subtaskDone}/{task.subtasks.length}
                  </div>
                )}
                {task.attachments && task.attachments.length > 0 && (
                  <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                    <Paperclip size={12} />
                    {task.attachments.length}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
