"use client";
import { Button } from "@/components/ui/button";
import { Briefcase, CalendarDays, ChevronLeft, ChevronRight, LayoutDashboard, ListTodo, User, AlertCircle, FolderKanban, CheckCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/tasks", icon: ListTodo, label: "Công việc" },
  { href: "/calendar", icon: CalendarDays, label: "Lịch" },
];

const CATEGORY_ITEMS = [
  { href: "/categories", icon: FolderKanban, label: "Danh mục" },
  { href: "/statuses", icon: CheckCircle, label: "Trạng thái" },
  { href: "/priorities", icon: AlertCircle, label: "Mức độ ưu tiên" },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  
  return (
    <aside className={`fixed left-0 top-0 h-screen bg-card border-r border-border transition-all duration-300 z-50 ${
      collapsed ? "w-16" : "w-64"
    }`}>
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 shrink-0">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M7 12.5L10.5 16L17 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {!collapsed && (
          <span className="text-lg font-bold text-foreground">TaskFlow</span>
        )}
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {!collapsed && (
          <span className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Menu
          </span>
        )}
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <item.icon size={19} strokeWidth={1.8} className="shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
              {isActive && !collapsed && (
                <span className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary-foreground" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-1 p-3 mt-4 border-t border-border">
        {!collapsed && (
          <span className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Quản lý
          </span>
        )}
        {CATEGORY_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <item.icon size={18} strokeWidth={1.8} className="shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="absolute bottom-4 right-2 h-8 w-8 rounded-full"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </Button>
    </aside>
  );
}
