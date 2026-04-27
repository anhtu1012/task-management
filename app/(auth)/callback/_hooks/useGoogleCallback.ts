/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthServices from "@/services/auth/api.service";
import { setAuthData } from "@/redux/store/slices/loginSlice";
import { setCookie } from "@/utils/client/getCookie";
import { LoginResponse } from "@/lib/schemas/auth/auth.response";

export function useGoogleCallback() {
  const dispatch = useDispatch();
  const router = useRouter();

  return useMutation({
    mutationFn: async (code: string): Promise<LoginResponse> => {
      return await AuthServices.googleCallback(code);
    },
    onSuccess: (data) => {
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

      toast.success("Đăng nhập Google thành công!");

      // Redirect to database selection page
      router.push("/");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Đăng nhập Google thất bại!",
      );
      // Redirect back to login on error
      router.push("/login");
    },
  });
}
