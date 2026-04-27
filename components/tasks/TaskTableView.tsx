"use client";

import React, { useMemo } from "react";
import { Category, Priority, Status, Task } from "@/types/task";
import { DataTable } from "@/components/custom/DataTable/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";

// Helper to get ID from object or string
const getId = (val: string | Category | Priority | Status | undefined | null) =>
  typeof val === "string" ? val : (val as { _id: string })?._id;

export default function TaskTableView({ tasks, onTaskClick }: Props) {
  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  const columns = useMemo<ColumnDef<Task>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Công việc",
        cell: ({ row }) => {
          const task = row.original;
          return (
            <span
              onClick={() => onTaskClick(task)}
              className="cursor-pointer font-semibold text-primary hover:underline"
            >
              {task.title}
            </span>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Danh mục",
        cell: ({ row }) => {
          const catId = getId(row.original.category);
          const category = categories.find((c) => c._id === catId);
          if (!category) return catId;
          return (
            <Badge
              variant="outline"
              style={{ borderColor: category.color, color: category.color }}
            >
              {category.name}
            </Badge>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => {
          const stId = getId(row.original.status);
          const status = statuses.find((s) => s._id === stId);
          if (!status) return stId;
          return (
            <Badge
              variant="secondary"
              style={{
                backgroundColor: status.color + "20",
                color: status.color,
              }}
            >
              {status.name}
            </Badge>
          );
        },
      },
      {
        accessorKey: "priority",
        header: "Mức độ",
        cell: ({ row }) => {
          const pId = getId(row.original.priority);
          const priority = priorities.find((p) => p._id === pId);
          if (!priority) return pId;
          return (
            <Badge
              variant="outline"
              style={{ borderColor: priority.color, color: priority.color }}
            >
              {priority.name}
            </Badge>
          );
        },
      },
      {
        accessorKey: "deadline",
        header: "Hạn chót",
        cell: ({ row }) => {
          const date = new Date(row.original.deadline);
          return date.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
        },
      },
    ],
    [onTaskClick, categories, priorities, statuses],
  );

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <DataTable
        columns={columns}
        data={tasks}
        usePagination={true}
        pageSize={10}
      />
    </div>
  );
}
