"use client";

import React, { useState, useCallback } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface CustomLayoutProps {
  children: React.ReactNode;
}

export default function CustomLayout({ children }: CustomLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} onToggle={handleToggleSidebar} />
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${
        sidebarCollapsed ? "ml-16" : "ml-64"
      }`}>
        <Header onCreateTask={() => setShowCreateModal(true)} />
        <main className="flex-1 overflow-y-auto bg-background">
          {children}
        </main>
      </div>

      {/* Global Create Task Modal */}
      {showCreateModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div 
            className="bg-card border border-border rounded-xl shadow-2xl p-8 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-foreground text-center mb-6">
              Vui lòng chuyển đến trang <strong className="text-primary">Công việc</strong> để tạo task mới.
            </p>
            <div className="flex gap-3 justify-center">
              <a
                href="/tasks"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Đi đến Công việc
              </a>
              <button
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
                onClick={() => setShowCreateModal(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
