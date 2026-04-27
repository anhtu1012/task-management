"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import AuthServices from "@/services/auth/api.service";
import extractErrorMessage from "@/utils/servers/extractErrorMessage";
import {
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from "@/lib/schemas/auth/forgotPassword.request";

export function useForgotPassword() {
  const router = useRouter();
  const t = useTranslations("auth.forgotPassword");

  // Step 1: Request OTP
  const requestOTP = useMutation({
    mutationFn: async (data: ForgotPasswordRequest) => {
      return await AuthServices.requestPasswordReset(data);
    },
    onSuccess: () => {
      toast.success(t("success.otpSent"));
    },
    onError: (error: unknown) => {
      const msg = extractErrorMessage(error) || t("error.otpFailed");
      toast.error(msg);
    },
  });

  // Step 2: Reset password with OTP
  const resetPassword = useMutation({
    mutationFn: async (data: ResetPasswordRequest) => {
      return await AuthServices.resetPassword(data);
    },
    onSuccess: () => {
      toast.success(t("success.passwordReset"));
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    },
    onError: (error: unknown) => {
      const msg = extractErrorMessage(error) || t("error.resetFailed");
      toast.error(msg);
    },
  });

  return {
    requestOTP,
    resetPassword,
  };
}
