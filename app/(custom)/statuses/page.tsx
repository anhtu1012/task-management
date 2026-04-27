"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, MoreVertical, CheckCircle } from "lucide-react";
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
import { useStatuses } from "@/hooks/useStatuses";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Status } from "@/types/task";

export default function StatusesPage() {
  const {
    statusesQuery,
    createStatusMutation,
    updateStatusMutation,
    deleteStatusMutation,
  } = useStatuses();

  const statuses = statusesQuery.data?.data || [];

  const [showDialog, setShowDialog] = useState(false);
  const [editingStatus, setEditingStatus] = useState<Status | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    color: "#3b82f6",
    description: "",
    columnOrder: 0,
  });

  const handleSave = async () => {
    try {
      if (editingStatus) {
        await updateStatusMutation.mutateAsync({
          id: editingStatus._id,
          data: formData,
        });
        toast.success("Cập nhật trạng thái thành công");
      } else {
        await createStatusMutation.mutateAsync(formData);
        toast.success("Thêm trạng thái thành công");
      }
      setShowDialog(false);
      setFormData({
        name: "",
        color: "#3b82f6",
        description: "",
        columnOrder: 0,
      });
      setEditingStatus(null);
    } catch (error) {
      console.error("Error saving status:", error);
      toast.error("Có lỗi xảy ra khi lưu trạng thái");
    }
  };

  const handleEdit = (status: Status) => {
    setEditingStatus(status);
    setFormData({
      name: status.name,
      color: status.color,
      description: status.description,
      columnOrder: status.columnOrder || 0,
    });
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa vĩnh viễn trạng thái này?")) {
      try {
        await deleteStatusMutation.mutateAsync(id);
        toast.success("Xóa trạng thái thành công");
      } catch (error) {
        console.error("Error deleting status:", error);
        toast.error("Có lỗi xảy ra khi xóa trạng thái");
      }
    }
  };

  if (statusesQuery.isLoading) {
    return <div className="p-6 text-center">Đang tải trạng thái...</div>;
  }

  // Sắp xếp statuses theo columnOrder
  const sortedStatuses = [...statuses].sort(
    (a, b) => (a.columnOrder || 0) - (b.columnOrder || 0),
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Trạng thái công việc</h1>
        <Button onClick={() => setShowDialog(true)} className="gap-2">
          <Plus size={16} /> Thêm trạng thái
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedStatuses.map((status: Status) => (
          <Card key={status._id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg font-semibold">
                {status.name}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(status)}>
                    <Edit2 size={14} className="mr-2" />
                    Chỉnh sửa
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDelete(status._id)}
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
                  style={{ backgroundColor: status.color + "20" }}
                >
                  <CheckCircle size={32} style={{ color: status.color }} />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground min-h-[40px]">
                  {status.description}
                </p>
                <Badge variant="outline" className="w-fit mx-auto">
                  Thứ tự: {status.columnOrder || 0}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingStatus ? "Chỉnh sửa" : "Thêm"} trạng thái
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
                placeholder="Nhập tên trạng thái"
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
                placeholder="Nhập mô tả"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="columnOrder" className="text-right">
                Thứ tự
              </Label>
              <Input
                id="columnOrder"
                type="number"
                value={formData.columnOrder}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    columnOrder: parseInt(e.target.value) || 0,
                  })
                }
                className="col-span-3"
                placeholder="Thứ tự hiển thị"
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
                createStatusMutation.isPending || updateStatusMutation.isPending
              }
            >
              {createStatusMutation.isPending || updateStatusMutation.isPending
                ? "Đang lưu..."
                : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
