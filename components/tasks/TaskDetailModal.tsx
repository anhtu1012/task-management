"use client";

import "@/app/quill-dark.css";
import {
  addSubtask,
  deleteSubtask,
  toggleSubtask,
  updateTask,
} from "@/redux/store/slices/taskSlice";
import {
  AlignLeft,
  Calendar,
  CheckSquare,
  Clock,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import dynamic from "next/dynamic";
import React, { useState, useMemo } from "react";
import "react-quill-new/dist/quill.snow.css";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ReactQuill = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");
    const { default: ImageResize } =
      await import("quill-image-resize-module-react");
    const { Quill } = await import("react-quill-new");

    if (Quill && !Quill.imports["modules/imageResize"]) {
      Quill.register("modules/imageResize", ImageResize);
    }

    return RQ;
  },
  { ssr: false },
);

// Cấu hình toolbar đầy đủ cho ReactQuill
const useQuillModules = () => {
  return useMemo(() => {
    if (typeof window === "undefined") return {};

    return {
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ font: [] }],
        [{ size: ["small", false, "large", "huge"] }],
        ["bold", "italic", "underline", "strike"],
        [{ color: [] }, { background: [] }],
        [{ script: "sub" }, { script: "super" }],
        [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
        [{ indent: "-1" }, { indent: "+1" }],
        [{ align: [] }],
        ["blockquote", "code-block"],
        ["link", "image", "video"],
        ["clean"],
      ],
      clipboard: {
        matchVisual: false,
      },
      imageResize: {
        parchment: null,
        modules: ["Resize", "DisplaySize"],
      },
    };
  }, []);
};

const quillFormats = [
  "header",
  "font",
  "size",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "script",
  "list",
  "indent",
  "align",
  "blockquote",
  "code-block",
  "link",
  "image",
  "video",
];

import { TaskService } from "@/services/task.service";
import {
  Category,
  Priority,
  Status,
  Subtask,
  Task,
  TaskCreatePayload,
} from "@/types/task";
import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";

interface Props {
  task: Task;
  onClose: () => void;
  onCreateNew?: () => void;
}

// Helper to get ID from object or string
const getId = (
  val: string | Category | Priority | Status | undefined | null,
) => (typeof val === "string" ? val : (val as { _id: string })?._id);

export default function TaskDetailModal({
  task: initialTask,
  onClose,
  onCreateNew,
}: Props) {
  const dispatch = useDispatch();
  const quillModules = useQuillModules();
  const loading = useSelector((state: RootState) => state.tasks.loading);

  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  // Lấy task trực tiếp từ Redux store để đảm bảo luôn có dữ liệu mới nhất
  const task =
    useSelector((state: RootState) =>
      state.tasks.tasks.find((t) => t._id === initialTask._id),
    ) || initialTask;

  const [desc, setDesc] = useState(task.description);
  const [newSubtask, setNewSubtask] = useState("");
  const [status, setStatus] = useState<string>(getId(task.status));
  const [priority, setPriority] = useState<string>(getId(task.priority));
  const [hasChanges, setHasChanges] = useState(false);

  const handleSaveMeta = async () => {
    if (hasChanges) {
      try {
        await TaskService.updateTask(dispatch, task._id, {
          status,
          priority,
          description: desc,
        });
        setHasChanges(false);
      } catch (error) {
        console.error("Failed to update task:", error);
      }
    }
  };

  const handleHardDelete = async () => {
    if (confirm("Bạn có chắc chắn muốn xóa vĩnh viễn công việc này?")) {
      try {
        await TaskService.hardDeleteTask(dispatch, task._id);
        onClose();
      } catch (error) {
        console.error("Failed to delete task:", error);
      }
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;

    const s: Subtask = {
      _id: `sub-${Date.now()}`,
      title: newSubtask,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const updatedSubtasks = [...task.subtasks, s];
    try {
      await TaskService.updateTask(dispatch, task._id, {
        subtasks: updatedSubtasks,
      });
      setNewSubtask("");
    } catch (error) {
      console.error("Failed to add subtask:", error);
    }
  };

  const formattedDeadline = new Date(task.deadline).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedCreated = new Date(task.createdAt).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const totalSubtasks = task.subtasks.length;

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="w-[98vw] max-w-[1800px] h-[94vh] p-0 overflow-hidden flex flex-col bg-background shadow-2xl">
        <DialogHeader
          className={`px-8 py-6 border-b border-border shrink-0 bg-muted/20 border-t-8`}
          style={{
            borderTopColor:
              priorities.find((p) => p._id === priority)?.color || "#94a3b8",
          }}
        >
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold text-foreground mb-3">
                {task.title}
              </DialogTitle>
              <div className="flex items-center gap-3">
                {categories.find((c) => c._id === getId(task.category)) && (
                  <Badge
                    variant="outline"
                    style={{
                      backgroundColor:
                        categories.find((c) => c._id === getId(task.category))
                          ?.color + "20",
                      color: categories.find(
                        (c) => c._id === getId(task.category),
                      )?.color,
                      borderColor:
                        categories.find((c) => c._id === getId(task.category))
                          ?.color + "40",
                    }}
                  >
                    {
                      categories.find((c) => c._id === getId(task.category))
                        ?.name
                    }
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  ID: {task._id}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleHardDelete}
                variant="destructive"
                className="gap-2 shadow-lg"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                Xóa vĩnh viễn
              </Button>
              <Button
                onClick={handleSaveMeta}
                variant="default"
                className="gap-2 shadow-lg"
                disabled={!hasChanges || loading}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <CheckSquare size={16} />
                )}
                {hasChanges ? "Cập nhật" : "Đã lưu"}
              </Button>
              {onCreateNew && (
                <Button
                  onClick={onCreateNew}
                  variant="secondary"
                  className="gap-2 shadow-lg"
                >
                  <Plus size={16} />
                  Tạo Task Mới
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* CỘT 1: Thông tin cơ bản & Subtasks */}
          <div className="lg:w-[40%] p-8 border-r border-border flex flex-col gap-6 overflow-y-auto bg-background">
            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase font-bold text-muted-foreground">
                  Trạng thái
                </Label>
                <Select
                  value={status}
                  onValueChange={(v: string) => {
                    setStatus(v);
                    setHasChanges(true);
                  }}
                >
                  <SelectTrigger className="bg-background h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s._id} value={s._id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: s.color }}
                          />
                          {s.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase font-bold text-muted-foreground">
                  Mức độ
                </Label>
                <Select
                  value={priority}
                  onValueChange={(v: string) => {
                    setPriority(v);
                    setHasChanges(true);
                  }}
                >
                  <SelectTrigger className="bg-background h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((p) => (
                      <SelectItem key={p._id} value={p._id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          {p.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Timeline Info */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900">
                <Calendar
                  size={16}
                  className="text-orange-600 dark:text-orange-400 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">Hạn chót</div>
                  <div className="text-sm font-semibold text-foreground truncate">
                    {formattedDeadline}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
                <Clock
                  size={16}
                  className="text-blue-600 dark:text-blue-400 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">Tạo lúc</div>
                  <div className="text-sm font-medium text-foreground truncate">
                    {formattedCreated}
                  </div>
                </div>
              </div>
            </div>

            {/* Subtasks */}
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <CheckSquare size={18} className="text-primary" />
                  Danh sách công việc con
                </h3>
                <span className="text-xs text-muted-foreground font-medium px-2 py-1 rounded-md bg-muted">
                  {totalSubtasks} việc
                </span>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                {task.subtasks.map((sub, idx) => (
                  <div
                    key={sub._id}
                    className={`group flex items-center gap-3 p-3 border border-border rounded-lg transition-all ${
                      sub.completed ? "bg-muted/50" : "bg-card hover:shadow-sm"
                    }`}
                  >
                    <Checkbox
                      checked={sub.completed}
                      onCheckedChange={async () => {
                        const updatedSubtasks = task.subtasks.map((s) =>
                          s._id === sub._id
                            ? { ...s, completed: !s.completed }
                            : s,
                        );
                        await TaskService.updateTask(dispatch, task._id, {
                          subtasks: updatedSubtasks,
                        });
                      }}
                      className="shrink-0"
                    />
                    <span className="flex items-center justify-center w-7 h-7 rounded-md bg-muted text-foreground text-xs font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span
                      className={`flex-1 text-sm ${
                        sub.completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {sub.title}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 transition-opacity"
                      onClick={async (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const updatedSubtasks = task.subtasks.filter(
                          (s) => s._id !== sub._id,
                        );
                        await TaskService.updateTask(dispatch, task._id, {
                          subtasks: updatedSubtasks,
                        });
                      }}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSubtask} className="flex gap-2">
                <Input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  placeholder="Nhập công việc con mới (Enter để thêm)..."
                  className="flex-1 bg-background h-11"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSubtask(e as React.FormEvent);
                    }
                  }}
                />
                <Button
                  type="submit"
                  disabled={!newSubtask.trim()}
                  className="h-11 px-4"
                  variant="secondary"
                >
                  <Plus size={16} className="mr-1" /> Thêm
                </Button>
              </form>
            </div>
          </div>

          {/* CỘT 2: Mô tả chi tiết */}
          <div className="lg:w-[60%] p-8 bg-muted/10 overflow-y-auto flex flex-col">
            <div className="space-y-3 flex-1 flex flex-col">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlignLeft size={18} className="text-primary" />
                Mô tả chi tiết
              </h3>
              <div className="flex-1 rounded-xl overflow-hidden border-2 border-border bg-card shadow-sm">
                <ReactQuill
                  theme="snow"
                  value={desc}
                  onChange={(value) => {
                    setDesc(value);
                    setHasChanges(true);
                  }}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Thêm mô tả chi tiết cho công việc... (Hỗ trợ: heading, list, checkbox, link, image, code block, v.v.)"
                  style={{ height: "100%" }}
                />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
