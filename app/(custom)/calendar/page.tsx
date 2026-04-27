import CalendarPage from "@/components/calendar/CalendarPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lịch Công việc | TaskFlow",
  description: "Tổng quan lịch công việc",
};

export default function Page() {
  return <CalendarPage />;
}
