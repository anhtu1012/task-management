/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import {
  Plus,
  Trash2,
  CheckSquare,
  AlignLeft,
  Calendar,
  Clock,
  Loader2,
} from "lucide-react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import "@/app/quill-dark.css";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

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

interface Props {
  onClose: () => void;
}

import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

import { TaskService } from "@/services/task.service";
import { TaskCreatePayload, Subtask } from "@/types/task";
import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";

export default function CreateTaskModal({ onClose }: Props) {
  const dispatch = useDispatch();
  const quillModules = useQuillModules();
  const loading = useSelector((state: RootState) => state.tasks.loading);

  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState<string>("");
  const [priority, setPriority] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  // Set default values when data is loaded
  React.useEffect(() => {
    if (categories.length > 0 && !category) {
      setCategory(categories[0]._id);
    }
  }, [categories, category]);

  React.useEffect(() => {
    if (statuses.length > 0 && !status) {
      // Sắp xếp theo columnOrder và lấy thằng nhỏ nhất
      const sortedStatuses = [...statuses].sort(
        (a, b) => a.columnOrder - b.columnOrder,
      );
      setStatus(sortedStatuses[0]._id);
    }
  }, [statuses, status]);

  React.useEffect(() => {
    if (priorities.length > 0 && !priority) {
      // Find medium priority (usually second one) or first one
      const defaultPriority = priorities[1] || priorities[0];
      if (defaultPriority) setPriority(defaultPriority._id);
    }
  }, [priorities, priority]);

  const tmrw = new Date();
  tmrw.setDate(tmrw.getDate() + 1);
  tmrw.setHours(23, 59, 0, 0);
  const [deadline, setDeadline] = useState(tmrw.toISOString().slice(0, 16));

  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState("");

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks([
      ...subtasks,
      {
        _id: `sub-${Date.now()}`,
        title: newSubtask,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewSubtask("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: TaskCreatePayload = {
      title,
      description: desc,
      category,
      assignedDate: new Date().toISOString(),
      deadline: new Date(deadline).toISOString(),
      status: status, // Default status ID
      priority,
      notes: "",
      attachments: [],
      subtasks: subtasks.map((s) => ({ ...s, _id: undefined })) as any, // Remove temp IDs for subtasks if backend generates them
      dependencies: [],
    };

    try {
      await TaskService.createTask(dispatch, newTask);
      onClose();
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const formattedDeadline = new Date(deadline).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="w-[98vw] max-w-[1800px] h-[96vh] p-0 overflow-hidden flex flex-col bg-background"
        showCloseButton={false}
      >
        {/* HEADER gọn với Tổng quan & Actions */}
        <DialogHeader className="px-4 py-3 border-b border-border shrink-0 bg-muted/10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <DialogTitle className="text-lg font-bold text-foreground shrink-0">
                Tạo Task mới
              </DialogTitle>

              {/* Tổng quan nhanh - inline */}
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {categories.find((c) => c._id === category) && (
                  <Badge
                    variant="outline"
                    style={{
                      backgroundColor:
                        categories.find((c) => c._id === category)?.color +
                        "20",
                      color: categories.find((c) => c._id === category)?.color,
                      borderColor:
                        categories.find((c) => c._id === category)?.color +
                        "40",
                    }}
                    className="text-[10px] h-5 px-2"
                  >
                    {categories.find((c) => c._id === category)?.name}
                  </Badge>
                )}
                {priorities.find((p) => p._id === priority) && (
                  <Badge
                    variant="outline"
                    style={{
                      backgroundColor:
                        priorities.find((p) => p._id === priority)?.color +
                        "20",
                      color: priorities.find((p) => p._id === priority)?.color,
                      borderColor:
                        priorities.find((p) => p._id === priority)?.color +
                        "40",
                    }}
                    className="text-[10px] h-5 px-2"
                  >
                    {priorities.find((p) => p._id === priority)?.name}
                  </Badge>
                )}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock size={12} />
                  <span className="truncate">{formattedDeadline}</span>
                </div>
                {subtasks.length > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CheckSquare size={12} />
                    <span>{subtasks.length} việc con</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons - compact */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                className="h-8 px-4 text-sm"
                onClick={onClose}
              >
                Huỷ
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  handleSubmit(e as React.FormEvent);
                }}
                className="h-8 px-4 text-sm"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={14} className="mr-1.5 animate-spin" />
                ) : (
                  <Plus size={14} className="mr-1.5" />
                )}
                Tạo
              </Button>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col lg:flex-row flex-1 overflow-hidden"
        >
          {/* CỘT 1: Thông tin cơ bản (30%) - Ultra compact */}
          <div className="lg:w-[30%] p-3 border-r border-border flex flex-col gap-2.5 overflow-y-auto bg-background">
            {/* Tên công việc */}
            <div className="space-y-1">
              <Label
                htmlFor="title"
                className="text-[10px] font-semibold text-foreground"
              >
                Tên công việc <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                autoFocus
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Thiết kế UI Dashboard..."
                className="font-medium text-xs h-8"
              />
            </div>

            {/* Thông tin cơ bản - Ultra Compact */}
            <div className="space-y-2 p-2.5 rounded-md border border-border bg-card">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Danh mục
                  </Label>
                  <Select
                    value={category}
                    onValueChange={(val: string) => setCategory(val)}
                  >
                    <SelectTrigger className="bg-background h-7 w-full text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c._id} value={c._id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Mức độ
                  </Label>
                  <Select
                    value={priority}
                    onValueChange={(val: string) => setPriority(val)}
                  >
                    <SelectTrigger className="bg-background h-7 w-full text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorities.map((p) => (
                        <SelectItem key={p._id} value={p._id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Deadline - Ultra Compact */}
            <div className="space-y-1 p-2.5 rounded-md border border-border bg-card">
              <Label className="text-[9px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                <Calendar size={10} />
                Hạn chót
              </Label>
              <Input
                type="datetime-local"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-background h-7 w-full text-xs"
              />
            </div>

            {/* Subtasks - Ultra Compact */}
            <div className="space-y-2 flex-1 p-2.5 rounded-md border border-border bg-muted/30">
              <div className="flex items-center justify-between">
                <Label className="text-[9px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                  <CheckSquare size={10} />
                  Công việc con
                </Label>
                <Badge variant="secondary" className="text-[9px] h-4 px-1.5">
                  {subtasks.length}
                </Badge>
              </div>

              <div className="flex flex-col gap-1 max-h-[180px] overflow-y-auto pr-1">
                {subtasks.map((sub, idx) => (
                  <div
                    key={sub._id}
                    className="group flex items-center gap-1.5 p-1.5 border border-border rounded bg-card hover:shadow-sm transition-all"
                  >
                    <span className="flex items-center justify-center w-4 h-4 rounded bg-primary/10 text-primary text-[9px] font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1 text-[10px] text-foreground truncate">
                      {sub.title}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0 transition-opacity"
                      onClick={() =>
                        setSubtasks(subtasks.filter((s) => s._id !== sub._id))
                      }
                    >
                      <Trash2 size={10} />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-1.5">
                <Input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSubtask(e as React.FormEvent);
                    }
                  }}
                  placeholder="Thêm việc con..."
                  className="flex-1 bg-background h-7 text-xs"
                />
                <Button
                  type="button"
                  onClick={handleAddSubtask}
                  disabled={!newSubtask.trim()}
                  className="shrink-0 h-7 px-2 text-xs"
                  variant="secondary"
                >
                  <Plus size={12} />
                </Button>
              </div>
            </div>
          </div>

          {/* CỘT 2: Mô tả chi tiết (70%) */}
          <div className="lg:w-[70%] p-3 bg-muted/10 overflow-y-auto flex flex-col gap-2">
            <div className="space-y-1 flex-1 flex flex-col">
              <Label className="text-[10px] font-semibold text-foreground flex items-center gap-1">
                <AlignLeft size={12} />
                Mô tả chi tiết
              </Label>
              <div className="flex-1 rounded-md overflow-hidden border border-border bg-card min-h-[400px]">
                <ReactQuill
                  theme="snow"
                  value={desc}
                  onChange={setDesc}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Thêm mô tả chi tiết, yêu cầu, ghi chú... (Hỗ trợ: heading, list, checkbox, link, image, code block, v.v.)"
                  style={{ height: "100%" }}
                />
              </div>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
