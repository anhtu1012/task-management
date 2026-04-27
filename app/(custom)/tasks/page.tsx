import TasksPage from "@/components/tasks/TasksPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản lý Công việc | TaskFlow",
  description: "Quản lý công việc và dự án",
};

export default function Page() {
  return <TasksPage />;
}
