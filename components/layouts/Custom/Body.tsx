"use client";

import { useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import { initializeTasks } from "@/redux/store/slices/taskSlice";
import { Task } from "@/types/task";
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  ArrowRight,
  Calendar,
  Target,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useCategories } from "@/hooks/useCategories";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";

function daysUntil(dateStr: string) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
  });
}

function subtaskProgress(task: Task) {
  if (!task.subtasks || task.subtasks.length === 0) return null;
  const done = task.subtasks.filter((s) => s.completed).length;
  return {
    done,
    total: task.subtasks.length,
    pct: Math.round((done / task.subtasks.length) * 100),
  };
}

export default function DashboardBody() {
  const dispatch = useDispatch();
  const tasks = useSelector((state: RootState) => state.tasks.tasks);
  const { categoriesQuery } = useCategories({ page: 1, limit: 100 });
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const categories = categoriesQuery.data?.data || [];
  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  useEffect(() => {
    dispatch(initializeTasks());
  }, [dispatch]);

  const doneStatusIds = useMemo(() => {
    return statuses
      .filter((s) => {
        const name = (s.name || "").toLowerCase();
        return (
          name.includes("hoàn thành") ||
          name.includes("done") ||
          name.includes("finished")
        );
      })
      .map((s) => s._id);
  }, [statuses]);

  const inProgressStatusIds = useMemo(() => {
    return statuses
      .filter((s) => {
        const name = (s.name || "").toLowerCase();
        return (
          name.includes("đang") ||
          name.includes("progress") ||
          name.includes("doing") ||
          name.includes("thực hiện")
        );
      })
      .map((s) => s._id);
  }, [statuses]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const inProgress = tasks.filter((t) => {
      const statusId = typeof t.status === "string" ? t.status : t.status?._id;
      return statusId && inProgressStatusIds.includes(statusId);
    }).length;

    const done = tasks.filter((t) => {
      const statusId = typeof t.status === "string" ? t.status : t.status?._id;
      return statusId && doneStatusIds.includes(statusId);
    }).length;

    const urgent = tasks.filter((t) => {
      const d = daysUntil(t.deadline);
      const statusId = typeof t.status === "string" ? t.status : t.status?._id;
      const isDone = statusId && doneStatusIds.includes(statusId);
      return !isDone && d <= 3;
    }).length;

    return { total, inProgress, done, urgent };
  }, [tasks, doneStatusIds, inProgressStatusIds]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        const statusId =
          typeof t.status === "string" ? t.status : t.status?._id;
        const isDone = statusId && doneStatusIds.includes(statusId);
        return !isDone;
      })
      .sort(
        (a, b) =>
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
      )
      .slice(0, 6);
  }, [tasks, doneStatusIds]);

  const recentDone = useMemo(() => {
    return tasks
      .filter((t) => {
        const statusId =
          typeof t.status === "string" ? t.status : t.status?._id;
        return statusId && doneStatusIds.includes(statusId);
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 4);
  }, [tasks, doneStatusIds]);

  const statCards = [
    {
      label: "Tổng công việc",
      value: stats.total,
      icon: ListTodo,
      color: "from-blue-500 to-blue-600",
      textColor: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "Đang thực hiện",
      value: stats.inProgress,
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
      textColor: "text-purple-600 dark:text-purple-400",
    },
    {
      label: "Sắp deadline",
      value: stats.urgent,
      icon: AlertTriangle,
      color: "from-orange-500 to-orange-600",
      textColor: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Hoàn thành",
      value: stats.done,
      icon: CheckCircle2,
      color: "from-green-500 to-green-600",
      textColor: "text-green-600 dark:text-green-400",
    },
  ];

  const completionRate =
    stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <div className="min-h-full bg-background">
      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Dashboard
            </h1>
            <p className="text-muted-foreground">Tổng quan công việc của bạn</p>
          </div>
          <Button
            asChild
            size="lg"
            className="gap-2 shadow-lg hover:shadow-xl transition-shadow"
          >
            <Link href="/tasks">
              Xem tất cả <ArrowRight size={16} />
            </Link>
          </Button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {s.label}
                  </p>
                  <p className={`text-4xl font-bold ${s.textColor}`}>
                    {s.value}
                  </p>
                </div>
                <div
                  className={`flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${s.color} shadow-lg group-hover:scale-110 transition-transform`}
                >
                  <s.icon className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
              </div>
              <div
                className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${s.color}`}
              />
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Tasks */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Clock className="w-6 h-6 text-primary" />
                Công việc sắp tới
              </h2>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/tasks">Xem tất cả</Link>
              </Button>
            </div>

            <div className="space-y-3">
              {upcomingTasks.map((task) => {
                const days = daysUntil(task.deadline);
                const progress = subtaskProgress(task);
                const isUrgent = days <= 1;
                const isWarning = days <= 3 && days > 1;

                const categoryId =
                  typeof task.category === "string"
                    ? task.category
                    : task.category?._id;
                const priorityId =
                  typeof task.priority === "string"
                    ? task.priority
                    : task.priority?._id;
                const statusId =
                  typeof task.status === "string"
                    ? task.status
                    : task.status?._id;

                const category = categories.find((c) => c._id === categoryId);
                const priority = priorities.find((p) => p._id === priorityId);
                const status = statuses.find((s) => s._id === statusId);

                return (
                  <div
                    key={task._id}
                    className={`group p-5 rounded-xl border bg-card hover:shadow-md transition-all ${
                      isUrgent
                        ? "border-destructive/50 bg-destructive/5"
                        : "border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {category && (
                          <Badge
                            variant="outline"
                            style={{
                              backgroundColor: category.color + "20",
                              color: category.color,
                              borderColor: category.color + "40",
                            }}
                          >
                            {category.name}
                          </Badge>
                        )}
                        {priority && (
                          <Badge
                            variant="outline"
                            style={{
                              backgroundColor: priority.color + "20",
                              color: priority.color,
                              borderColor: priority.color + "40",
                            }}
                          >
                            {priority.name}
                          </Badge>
                        )}
                      </div>
                      {status && (
                        <Badge
                          variant="secondary"
                          style={{
                            backgroundColor: status.color + "20",
                            color: status.color,
                          }}
                        >
                          {status.name}
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                      {task.title}
                    </h3>

                    <div className="flex items-center justify-between">
                      <div
                        className={`flex items-center gap-2 text-sm font-medium ${
                          isUrgent
                            ? "text-destructive"
                            : isWarning
                              ? "text-orange-600 dark:text-orange-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        <Calendar size={14} />
                        {days < 0
                          ? `Quá hạn ${Math.abs(days)} ngày`
                          : days === 0
                            ? "Hôm nay"
                            : days === 1
                              ? "Ngày mai"
                              : `Còn ${days} ngày`}
                      </div>
                      {progress && (
                        <div className="flex items-center gap-2">
                          <Progress value={progress.pct} className="w-20 h-2" />
                          <span className="text-xs font-semibold text-muted-foreground">
                            {progress.done}/{progress.total}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Completed */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
                Hoàn thành gần đây
              </h2>
              <div className="space-y-2">
                {recentDone.map((task) => (
                  <div
                    key={task._id}
                    className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 shrink-0 group-hover:scale-110 transition-transform">
                      <CheckCircle2
                        size={20}
                        className="text-green-600 dark:text-green-400"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {task.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Hoàn thành {formatDate(task.updatedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Overview */}
            <div className="p-6 rounded-xl border border-border bg-gradient-to-br from-card to-muted/20 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground">
                  Tiến độ chung
                </h3>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-5xl font-bold text-primary mb-1">
                    {completionRate}%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tỷ lệ hoàn thành
                  </p>
                </div>

                <Progress value={completionRate} className="h-3" />

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
                  <div className="text-center p-3 rounded-lg bg-green-100 dark:bg-green-950">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {stats.done}
                    </div>
                    <div className="text-xs text-green-700 dark:text-green-300 font-medium">
                      Hoàn thành
                    </div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-blue-100 dark:bg-blue-950">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {stats.inProgress}
                    </div>
                    <div className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                      Đang làm
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
