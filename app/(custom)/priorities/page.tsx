"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, AlertCircle, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { usePriorities } from "@/hooks/usePriorities";
import { toast } from "sonner";
import { Priority } from "@/types/task";

export default function PrioritiesPage() {
  const {
    prioritiesQuery,
    createPriorityMutation,
    updatePriorityMutation,
    deletePriorityMutation,
  } = usePriorities();

  const priorities = prioritiesQuery.data?.data || [];

  const [showDialog, setShowDialog] = useState(false);
  const [editingPriority, setEditingPriority] = useState<Priority | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    color: "#3b82f6",
    description: "",
    level: 1,
  });

  const handleSave = async () => {
    try {
      if (editingPriority) {
        await updatePriorityMutation.mutateAsync({
          id: editingPriority._id,
          data: formData,
        });
        toast.success("Cập nhật mức độ ưu tiên thành công");
      } else {
        await createPriorityMutation.mutateAsync(formData);
        toast.success("Thêm mức độ ưu tiên thành công");
      }
      setShowDialog(false);
      setFormData({ name: "", color: "#3b82f6", description: "", level: 1 });
      setEditingPriority(null);
    } catch (error) {
      console.error("Error saving priority:", error);
      toast.error("Có lỗi xảy ra khi lưu mức độ ưu tiên");
    }
  };

  const handleEdit = (priority: Priority) => {
    setEditingPriority(priority);
    setFormData({
      name: priority.name,
      color: priority.color,
      description: priority.description,
      level: priority.level,
    });
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa vĩnh viễn mức độ này?")) {
      try {
        await deletePriorityMutation.mutateAsync(id);
        toast.success("Xóa mức độ ưu tiên thành công");
      } catch (error) {
        console.error("Error deleting priority:", error);
        toast.error("Có lỗi xảy ra khi xóa mức độ ưu tiên");
      }
    }
  };

  const sortedPriorities = [...priorities].sort((a, b) => b.level - a.level);

  if (prioritiesQuery.isLoading) {
    return <div className="p-6 text-center">Đang tải mức độ ưu tiên...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Mức độ ưu tiên</h1>
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-2">
          <Plus size={16} /> Thêm mức độ
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedPriorities.map((priority: Priority) => (
          <Card
            key={priority._id}
            className="relative overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ backgroundColor: priority.color }}
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-4">
              <CardTitle className="text-lg font-semibold">
                {priority.name}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(priority)}>
                    <Edit2 size={14} className="mr-2" />
                    Chỉnh sửa
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDelete(priority._id)}
                    className="text-destructive"
                  >
                    <Trash2 size={14} className="mr-2" />
                    Xóa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-3 text-center">
              <div className="flex justify-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: priority.color + "20" }}
                >
                  <AlertCircle size={32} style={{ color: priority.color }} />
                </div>
              </div>
              <p className="text-sm text-muted-foreground min-h-[40px]">
                {priority.description}
              </p>
              <Badge variant="outline" className="w-fit mx-auto">
                Cấp độ {priority.level}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingPriority ? "Chỉnh sửa" : "Thêm"} mức độ ưu tiên
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Tên
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="col-span-3"
                placeholder="Ví dụ: Cao, Trung bình..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="level" className="text-right">
                Cấp độ
              </Label>
              <Input
                id="level"
                type="number"
                min="1"
                max="10"
                value={formData.level}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    level: parseInt(e.target.value) || 1,
                  })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="color" className="text-right">
                Màu sắc
              </Label>
              <Input
                id="color"
                type="color"
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                className="col-span-3 h-10 p-1"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Mô tả
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="col-span-3"
                placeholder="Mô tả ngắn gọn..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                createPriorityMutation.isPending ||
                updatePriorityMutation.isPending
              }
            >
              {createPriorityMutation.isPending ||
              updatePriorityMutation.isPending
                ? "Đang lưu..."
                : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
