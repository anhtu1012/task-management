import { Button } from "@/components/ui/button";
import { usePriorities } from "@/hooks/usePriorities";
import { useStatuses } from "@/hooks/useStatuses";
import { Category, Priority, Status, Task } from "@/types/task";
import {
  addMonths,
  addYears,
  differenceInDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
  subYears,
} from "date-fns";
import { vi } from "date-fns/locale";
import { motion } from "framer-motion";
import { Maximize2, Minimize2, Target } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

type ViewMode = "day" | "week" | "month";

// Helper to get ID from object or string
const getId = (val: string | Category | Priority | Status | undefined | null) =>
  typeof val === "string" ? val : (val as { _id: string })?._id;

export default function GanttView({ tasks, onTaskClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { prioritiesQuery } = usePriorities({ page: 1, limit: 100 });
  const { statusesQuery } = useStatuses({ page: 1, limit: 100 });

  const priorities = prioritiesQuery.data?.data || [];
  const statuses = statusesQuery.data?.data || [];

  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [showSidebar, setShowSidebar] = useState(true);

  // Timeline range calculation based on viewMode
  const { startDate, endDate, cellWidth } = useMemo(() => {
    const now = new Date();
    if (viewMode === "day") {
      return {
        startDate: startOfMonth(subMonths(now, 1)),
        endDate: endOfMonth(addMonths(now, 3)),
        cellWidth: 40,
      };
    } else if (viewMode === "week") {
      return {
        startDate: startOfWeek(subMonths(now, 2)),
        endDate: endOfWeek(addMonths(now, 6)),
        cellWidth: 100, // width per week
      };
    } else {
      return {
        startDate: startOfYear(subYears(now, 1)),
        endDate: endOfYear(addYears(now, 2)),
        cellWidth: 150, // width per month
      };
    }
  }, [viewMode]);

  const timeUnits = useMemo(() => {
    if (viewMode === "day") {
      return eachDayOfInterval({ start: startDate, end: endDate });
    } else if (viewMode === "week") {
      return eachWeekOfInterval({ start: startDate, end: endDate });
    } else {
      return eachMonthOfInterval({ start: startDate, end: endDate });
    }
  }, [startDate, endDate, viewMode]);

  const headerGroups = useMemo(() => {
    if (viewMode === "day") {
      const groups: { name: string; unitCount: number }[] = [];
      let current = startDate;
      while (current <= endDate) {
        const start = startOfMonth(current);
        const end = endOfMonth(current);
        const actualEnd = end > endDate ? endDate : end;
        const daysInMonth =
          differenceInDays(actualEnd, current < start ? start : current) + 1;
        groups.push({
          name: format(current, "MMMM yyyy", { locale: vi }),
          unitCount: daysInMonth,
        });
        current = addMonths(start, 1);
      }
      return groups;
    } else if (viewMode === "week") {
      const groups: { name: string; unitCount: number }[] = [];
      let current = startDate;
      while (current <= endDate) {
        const start = startOfMonth(current);
        const end = endOfMonth(current);
        const actualEnd = end > endDate ? endDate : end;

        // Find weeks that start in this month
        const weeks = eachWeekOfInterval({
          start: current < start ? start : current,
          end: actualEnd,
        });
        if (weeks.length > 0) {
          groups.push({
            name: format(current, "MMMM yyyy", { locale: vi }),
            unitCount: weeks.length,
          });
        }
        current = addMonths(start, 1);
      }
      return groups;
    } else {
      const groups: { name: string; unitCount: number }[] = [];
      let current = startDate;
      while (current <= endDate) {
        const start = startOfYear(current);
        const end = endOfYear(current);
        const actualEnd = end > endDate ? endDate : end;
        const monthsInYear =
          differenceInDays(actualEnd, current < start ? start : current) > 300
            ? 12
            : 6; // simplified

        // Count months in this year range
        const monthsInThisYear = eachMonthOfInterval({
          start: current < start ? start : current,
          end: actualEnd,
        }).length;

        groups.push({
          name: format(current, "yyyy"),
          unitCount: monthsInThisYear,
        });
        current = addYears(start, 1);
      }
      return groups;
    }
  }, [startDate, endDate, viewMode]);

  const getStatusColor = (statusId: string) => {
    return statuses.find((s) => s._id === statusId)?.color || "#94a3b8";
  };

  const getTaskPosition = (task: Task) => {
    const taskStart = startOfDay(new Date(task.assignedDate));
    const taskEnd = startOfDay(new Date(task.deadline));

    const totalDaysInTimeline = differenceInDays(endDate, startDate) + 1;
    const daysFromStart = differenceInDays(taskStart, startDate);
    const taskDuration = differenceInDays(taskEnd, taskStart) + 1;

    let pixelStart = 0;
    let pixelWidth = 0;

    if (viewMode === "day") {
      pixelStart = daysFromStart * cellWidth;
      pixelWidth = taskDuration * cellWidth;
    } else if (viewMode === "week") {
      pixelStart = (daysFromStart / 7) * cellWidth;
      pixelWidth = (taskDuration / 7) * cellWidth;
    } else {
      // Month view approximation
      pixelStart = (daysFromStart / 30.44) * cellWidth;
      pixelWidth = (taskDuration / 30.44) * cellWidth;
    }

    // Clamp
    if (pixelStart < 0) {
      pixelWidth += pixelStart;
      pixelStart = 0;
    }

    const totalWidth = timeUnits.length * cellWidth;
    if (pixelStart >= totalWidth) return null;
    if (pixelStart + pixelWidth > totalWidth)
      pixelWidth = totalWidth - pixelStart;
    if (pixelWidth <= 0) pixelWidth = cellWidth / 2;

    return { left: pixelStart, width: pixelWidth };
  };

  // Scroll to today on mount or viewMode change
  useEffect(() => {
    if (containerRef.current) {
      const today = new Date();
      let offset = 0;
      if (viewMode === "day") {
        offset = differenceInDays(startOfDay(today), startDate);
      } else if (viewMode === "week") {
        offset = differenceInDays(startOfDay(today), startDate) / 7;
      } else {
        offset = differenceInDays(startOfDay(today), startDate) / 30.44;
      }

      containerRef.current.scrollLeft =
        offset * cellWidth -
        containerRef.current.offsetWidth / 2 +
        (showSidebar ? 140 : 0);
    }
  }, [startDate, viewMode, cellWidth, showSidebar]);

  const today = new Date();

  return (
    <div className="flex flex-col h-full w-full min-w-0 bg-card border rounded-xl overflow-hidden shadow-sm">
      {/* TIMELINE CONTROLS */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-muted/30 shrink-0 flex-wrap gap-4">
        <div className="flex items-center gap-6">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Target className="text-primary" size={20} />
            Lộ trình công việc
          </h2>

          <div className="flex items-center bg-background rounded-lg border p-1 shadow-sm">
            <Button
              variant={viewMode === "day" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("day")}
              className="h-7 text-[10px] px-3 font-bold uppercase"
            >
              Ngày
            </Button>
            <Button
              variant={viewMode === "week" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("week")}
              className="h-7 text-[10px] px-3 font-bold uppercase"
            >
              Tuần
            </Button>
            <Button
              variant={viewMode === "month" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("month")}
              className="h-7 text-[10px] px-3 font-bold uppercase"
            >
              Tháng
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSidebar(!showSidebar)}
            className="gap-2 h-8 text-xs"
          >
            {showSidebar ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            {showSidebar ? "Ẩn cột tên" : "Hiện cột tên"}
          </Button>
        </div>

        <div className="flex items-center gap-4">
          {statuses.map((s) => (
            <div key={s._id} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span className="text-xs text-muted-foreground font-medium">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {/* GANTT CONTAINER */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto relative select-none scrollbar-thin scrollbar-thumb-muted-foreground/20"
        >
          <div className="flex flex-col min-w-max">
            {/* HEADER */}
            <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b">
              {/* UPPER HEADER (Months/Years) */}
              <div className="flex">
                {showSidebar && (
                  <div className="w-[280px] shrink-0 border-r bg-muted/20" />
                )}
                {headerGroups.map((g, i) => (
                  <div
                    key={i}
                    className="border-r px-4 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex-shrink-0 flex items-center justify-center bg-muted/5"
                    style={{ width: g.unitCount * cellWidth }}
                  >
                    {g.name}
                  </div>
                ))}
              </div>

              {/* LOWER HEADER (Units: Days/Weeks/Months) */}
              <div className="flex border-t">
                {showSidebar && (
                  <div className="w-[280px] shrink-0 border-r bg-muted/20 px-6 py-2 text-[10px] font-black text-muted-foreground uppercase tracking-tighter">
                    Tên công việc
                  </div>
                )}
                {timeUnits.map((unit, i) => {
                  let label = "";
                  let subLabel = "";
                  let isCurrent = false;

                  if (viewMode === "day") {
                    label = format(unit, "d");
                    subLabel = format(unit, "eee", { locale: vi });
                    isCurrent = isSameDay(unit, today);
                  } else if (viewMode === "week") {
                    label = `T${format(unit, "w")}`;
                    subLabel = format(unit, "d/M");
                    isCurrent =
                      differenceInDays(today, unit) >= 0 &&
                      differenceInDays(today, unit) < 7;
                  } else {
                    label = format(unit, "MM");
                    subLabel = format(unit, "yyyy");
                    isCurrent =
                      differenceInDays(today, unit) >= 0 &&
                      differenceInDays(today, unit) < 30;
                  }

                  const isWeekend =
                    viewMode === "day" &&
                    (unit.getDay() === 0 || unit.getDay() === 6);

                  return (
                    <div
                      key={i}
                      className={`shrink-0 border-r py-2 text-center text-[10px] flex flex-col items-center justify-center transition-colors
                        ${isCurrent ? "bg-primary/10 text-primary font-bold" : ""}
                        ${isWeekend ? "bg-muted/30" : ""}
                      `}
                      style={{ width: cellWidth }}
                    >
                      <span className="opacity-50 font-medium">{subLabel}</span>
                      <span className="font-bold">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BODY */}
            <div className="relative">
              {/* VERTICAL GRID LINES */}
              <div className="absolute inset-0 flex pointer-events-none">
                {showSidebar && (
                  <div className="w-[280px] shrink-0 border-r bg-muted/5" />
                )}
                {timeUnits.map((unit, i) => {
                  let isCurrent = false;
                  if (viewMode === "day") isCurrent = isSameDay(unit, today);
                  else if (viewMode === "week")
                    isCurrent =
                      differenceInDays(today, unit) >= 0 &&
                      differenceInDays(today, unit) < 7;
                  else
                    isCurrent =
                      differenceInDays(today, unit) >= 0 &&
                      differenceInDays(today, unit) < 30;

                  return (
                    <div
                      key={i}
                      className={`shrink-0 border-r border-border/40 ${isCurrent ? "bg-primary/5" : ""}`}
                      style={{ width: cellWidth }}
                    />
                  );
                })}
              </div>

              {/* TASKS ROWS */}
              <div className="relative z-10">
                {tasks.map((task) => {
                  const pos = getTaskPosition(task);
                  const statusId = getId(task.status);
                  const statusColor = getStatusColor(statusId);

                  return (
                    <div
                      key={task._id}
                      className="flex group hover:bg-muted/40 transition-colors border-b border-border/40 min-h-[52px]"
                    >
                      {/* TASK LABEL (Sidebar) */}
                      {showSidebar && (
                        <div className="w-[280px] shrink-0 border-r px-6 py-3 flex flex-col justify-center gap-0.5 sticky left-0 bg-background/95 backdrop-blur-sm z-10 group-hover:bg-muted/90">
                          <span
                            className="text-xs font-bold truncate cursor-pointer hover:text-primary transition-colors leading-tight"
                            onClick={() => onTaskClick(task)}
                          >
                            {task.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: statusColor }}
                            />
                            <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tight">
                              {
                                statuses.find((s) => s._id === statusId)
                                  ?.name
                              }
                            </span>
                          </div>
                        </div>
                      )}

                      {/* TASK BAR AREA */}
                      <div className="relative flex-1 py-3">
                        {pos && (
                          <motion.div
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            transformTemplate={({ scaleX }) =>
                              `scaleX(${scaleX})`
                            }
                            className="absolute h-7 rounded-md shadow-sm cursor-pointer group/bar flex items-center overflow-hidden border border-white/10"
                            style={{
                              originX: 0,
                              left: pos.left + 4,
                              width: Math.max(pos.width - 8, 20),
                              backgroundColor: statusColor,
                              borderColor: statusColor,
                              zIndex: 5,
                            }}
                            onClick={() => onTaskClick(task)}
                          >
                            {/* TASK INFO ON BAR */}
                            <div className="absolute inset-0 flex items-center px-2 pointer-events-none">
                              <span className="text-[9px] font-black truncate text-white uppercase tracking-tighter">
                                {task.title}
                              </span>
                            </div>

                            {/* TOOLTIP ON HOVER */}
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground px-2 py-1 rounded text-[10px] whitespace-nowrap opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none shadow-xl border font-bold z-50">
                              {format(new Date(task.assignedDate), "dd/MM")} -{" "}
                              {format(new Date(task.deadline), "dd/MM")}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* EMPTY STATE */}
              {tasks.length === 0 && (
                <div className="flex items-center justify-center py-20 text-muted-foreground italic font-medium">
                  Chưa có công việc nào trong danh sách
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="px-6 py-3 border-t bg-muted/20 flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">
          GANTT ENGINE v2.0 • {viewMode} view
        </p>
        <div className="flex gap-5">
          {priorities.map((p) => (
            <div key={p._id} className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full shadow-inner"
                style={{ backgroundColor: p.color }}
              />
              <span className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">
                {p.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
