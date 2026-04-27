"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, MoreVertical, FolderKanban } from "lucide-react";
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
import { useCategories } from "@/hooks/useCategories";
import { toast } from "sonner";
import { Category } from "@/types/task";

export default function CategoriesPage() {
  const {
    categoriesQuery,
    createCategoryMutation,
    updateCategoryMutation,
    deleteCategoryMutation,
  } = useCategories();

  const categories = categoriesQuery.data?.data || [];

  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    color: "#6366f1",
    description: "",
  });

  const handleSave = async () => {
    try {
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory._id,
          data: formData,
        });
        toast.success("Cập nhật danh mục thành công");
      } else {
        await createCategoryMutation.mutateAsync(formData);
        toast.success("Thêm danh mục thành công");
      }
      setShowDialog(false);
      setFormData({ name: "", color: "#6366f1", description: "" });
      setEditingCategory(null);
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error("Có lỗi xảy ra khi lưu danh mục");
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      color: category.color,
      description: category.description,
    });
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa vĩnh viễn danh mục này?")) {
      try {
        await deleteCategoryMutation.mutateAsync(id);
        toast.success("Xóa danh mục thành công");
      } catch (error) {
        console.error("Error deleting category:", error);
        toast.error("Có lỗi xảy ra khi xóa danh mục");
      }
    }
  };

  if (categoriesQuery.isLoading) {
    return <div className="p-6 text-center">Đang tải danh mục...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Danh mục công việc</h1>
        <Button onClick={() => setShowDialog(true)} className="gap-2">
          <Plus size={16} /> Thêm danh mục
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category: Category) => (
          <Card
            key={category._id}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg font-semibold">
                {category.name}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(category)}>
                    <Edit2 size={14} className="mr-2" />
                    Chỉnh sửa
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDelete(category._id)}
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
                  style={{ backgroundColor: category.color + "20" }}
                >
                  <FolderKanban size={32} style={{ color: category.color }} />
                </div>
              </div>
              <p className="text-sm text-muted-foreground min-h-[40px]">
                {category.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Chỉnh sửa" : "Thêm"} danh mục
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
                placeholder="Nhập tên danh mục"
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                createCategoryMutation.isPending ||
                updateCategoryMutation.isPending
              }
            >
              {createCategoryMutation.isPending ||
              updateCategoryMutation.isPending
                ? "Đang lưu..."
                : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
