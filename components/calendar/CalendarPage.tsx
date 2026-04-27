"use client";

import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Task } from "@/types/task";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Briefcase,
  User,
} from "lucide-react";
import TaskDetailModal from "@/components/tasks/TaskDetailModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DAY_NAMES = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export default function CalendarPage() {
  const tasks = useSelector((state: RootState) => state.tasks.tasks);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const today = () => {
    setCurrentDate(new Date());
  };

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  ).getDay();

  const calendarGrid = useMemo(() => {
    const grid: { date: Date; isCurrentMonth: boolean }[][] = [];
    let currentWeek: { date: Date; isCurrentMonth: boolean }[] = [];

    const prevMonthDays = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      0,
    ).getDate();
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      currentWeek.push({
        date: new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - 1,
          prevMonthDays - i,
        ),
        isCurrentMonth: false,
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      currentWeek.push({
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i),
        isCurrentMonth: true,
      });

      if (currentWeek.length === 7) {
        grid.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      let nextMonthDay = 1;
      while (currentWeek.length < 7) {
        currentWeek.push({
          date: new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            nextMonthDay++,
          ),
          isCurrentMonth: false,
        });
      }
      grid.push(currentWeek);
    }

    return grid;
  }, [currentDate, daysInMonth, firstDayOfMonth]);

  const monthYearLabel = currentDate.toLocaleDateString("vi-VN", {
    month: "long",
    year: "numeric",
  });
  const todayStr = new Date().toDateString();

  return (
    <div className="min-h-full bg-background">
      <div className="container mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
              <CalendarIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground capitalize">
                {monthYearLabel}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Lịch công việc của bạn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={today} className="h-10">
              Hôm nay
            </Button>
            <div className="flex items-center gap-1 border border-border rounded-lg p-1 bg-card">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevMonth}
                className="h-8 w-8"
              >
                <ChevronLeft size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={nextMonth}
                className="h-8 w-8"
              >
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 px-4 py-3 bg-card border border-border rounded-xl">
          <span className="text-sm font-semibold text-muted-foreground">
            Danh mục:
          </span>
          <div className="flex items-center gap-2">
            <Briefcase size={16} className="text-blue-500" />
            <span className="text-sm font-medium text-foreground">
              Công việc
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User size={16} className="text-purple-500" />
            <span className="text-sm font-medium text-foreground">Cá nhân</span>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          {/* Day Names */}
          <div className="grid grid-cols-7 border-b border-border bg-muted/30">
            {DAY_NAMES.map((name) => (
              <div key={name} className="p-4 text-center">
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                  {name}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="divide-y divide-border">
            {calendarGrid.map((week, wIdx) => (
              <div
                key={wIdx}
                className="grid grid-cols-7 divide-x divide-border"
              >
                {week.map((day, dIdx) => {
                  const isToday = day.date.toDateString() === todayStr;

                  const dayTasks = tasks.filter((t) => {
                    const deadline = new Date(t.deadline);
                    return (
                      deadline.getDate() === day.date.getDate() &&
                      deadline.getMonth() === day.date.getMonth() &&
                      deadline.getFullYear() === day.date.getFullYear()
                    );
                  });

                  return (
                    <div
                      key={dIdx}
                      className={`min-h-[120px] p-3 transition-colors ${
                        !day.isCurrentMonth
                          ? "bg-muted/20"
                          : "bg-background hover:bg-accent/5"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-all ${
                            isToday
                              ? "bg-primary text-primary-foreground shadow-md scale-110"
                              : !day.isCurrentMonth
                                ? "text-muted-foreground/50"
                                : "text-foreground"
                          }`}
                        >
                          {day.date.getDate()}
                        </span>
                        {dayTasks.length > 0 && (
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-xs font-bold"
                          >
                            {dayTasks.length}
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {dayTasks.slice(0, 3).map((task) => (
                          <button
                            key={task._id}
                            onClick={() => setSelectedTask(task)}
                            className={`w-full text-left px-2 py-1.5 rounded-md text-xs font-medium transition-all hover:shadow-md group ${
                              task.category === "work"
                                ? "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
                                : "bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:hover:bg-purple-900"
                            } ${
                              task.status === "done"
                                ? "opacity-60 line-through"
                                : ""
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              {task.category === "work" ? (
                                <Briefcase size={10} className="shrink-0" />
                              ) : (
                                <User size={10} className="shrink-0" />
                              )}
                              <span className="truncate group-hover:font-semibold transition-all">
                                {task.title}
                              </span>
                            </div>
                          </button>
                        ))}
                        {dayTasks.length > 3 && (
                          <div className="text-xs text-muted-foreground font-medium text-center py-1">
                            +{dayTasks.length - 3} việc khác
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
