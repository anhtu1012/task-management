/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthServices from "@/services/auth/api.service";
import { setAuthData } from "@/redux/store/slices/loginSlice";
import { setCookie } from "@/utils/client/getCookie";
import { UserRequestLoginItem } from "@/lib/schemas/auth/auth.request";
import { LoginResponse } from "@/lib/schemas/auth/auth.response";
import { databaseApi } from "@/apis/database.api";
import { setSelectedDatabase } from "@/redux/store/slices/databaseSlice";
export function useLogin() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [loadingStep, setLoadingStep] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async (
      formData: UserRequestLoginItem,
    ): Promise<LoginResponse> => {
      setLoadingStep("Đang xác thực...");
      setProgress(20);
      return await AuthServices.login(formData);
    },
    onSuccess: async (data) => {
      setLoadingStep("Lưu thông tin đăng nhập...");
      setProgress(40);
      // Lưu thông tin vào Redux store
      dispatch(
        setAuthData({
          accessToken: data.accessToken,
          userProfile: data.userProfile,
        }),
      );

      // Lưu token vào cookie sử dụng helper project
      try {
        setCookie("accessToken", data.accessToken, 7); // expires in 7 days
      } catch {
        try {
          localStorage.setItem("accessToken", data.accessToken);
        } catch {
          // ignore
        }
      }

      // Kiểm tra và khởi tạo database task_management
      try {
        setLoadingStep("Kiểm tra cơ sở dữ liệu...");
        setProgress(60);
        const dbName = "task_management";
        let databases = await databaseApi.getDatabases();
        let found = databases.data.find((db) => db.name === dbName);

        if (!found) {
          setLoadingStep("Khởi tạo dữ liệu mẫu (có thể mất vài giây)...");
          setProgress(75);
          const response = await fetch("/taskManager_export.json");
          const blob = await response.blob();
          const file = new File([blob], "taskManager_export.json", {
            type: "application/json",
          });

          await databaseApi.importDatabase(file);

          // Lấy lại danh sách database sau khi import
          databases = await databaseApi.getDatabases();
          found = databases.data.find((db) => db.name === dbName);
        }

        if (found) {
          setLoadingStep("Hoàn tất thiết lập...");
          setProgress(90);
          dispatch(setSelectedDatabase({ id: found.id, name: found.name }));
        } else {
          toast.error("Không thể khởi tạo cơ sở dữ liệu task_management");
        }
      } catch (err) {
        console.error("Database init error:", err);
      }

      setProgress(100);
      toast.success("Đăng nhập thành công!");

      // Redirect to database selection page
      if (data.userProfile.role === "admin") {
        router.push("/403");
      } else {
        router.push("/");
      }
    },
    onError: (error: any) => {
      setLoadingStep(null);
      setProgress(0);
      toast.error(error?.response?.data?.message || "Đăng nhập thất bại!");
    },
  });

  return { ...mutation, loadingStep, progress };
}
