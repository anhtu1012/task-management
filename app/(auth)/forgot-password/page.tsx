"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "@tanstack/react-form";
import { useForgotPassword } from "./_hooks/useForgotPassword";
import { ArrowLeft } from "lucide-react";

export default function ForgotPassword() {
  const t = useTranslations("auth.forgotPassword");
  const { requestOTP, resetPassword } = useForgotPassword();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");

  // Step 1 Form: Email
  const step1Form = useForm({
    defaultValues: {
      email: "",
    },
    onSubmit: async ({ value }) => {
      setEmail(value.email);
      await requestOTP.mutateAsync(value);
      setStep(2);
    },
  });

  // Step 2 Form: OTP + New Password
  const step2Form = useForm({
    defaultValues: {
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      if (value.newPassword !== value.confirmPassword) {
        return;
      }
      await resetPassword.mutateAsync({
        email,
        otp: value.otp,
        newPassword: value.newPassword,
      });
    },
  });

  return (
    <div className="w-full h-full flex items-center justify-center">
      <Card className="w-full max-w-md relative z-10 bg-slate-950/30 backdrop-blur-md border-slate-800/50 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="text-sm text-slate-400">
              {t("stepIndicator", { current: step, total: 2 })}
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            {step === 1 ? t("step1.title") : t("step2.title")}
          </CardTitle>
          <CardDescription className="text-slate-300">
            {step === 1 ? t("step1.description") : t("step2.description")}
          </CardDescription>
        </CardHeader>

        {step === 1 ? (
          <>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  step1Form.handleSubmit();
                }}
              >
                <div className="flex flex-col gap-4">
                  <step1Form.Field
                    name="email"
                    validators={{
                      onChange: ({ value }) => {
                        if (!value) return t("validation.emailRequired");
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
                          return t("validation.emailInvalid");
                        return undefined;
                      },
                    }}
                  >
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor="email" className="text-slate-200">
                          {t("step1.email")}
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder={t("step1.emailPlaceholder")}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          className="bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-sm text-red-400">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </div>
                    )}
                  </step1Form.Field>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none"
                disabled={requestOTP.isPending}
                onClick={() => step1Form.handleSubmit()}
              >
                {requestOTP.isPending
                  ? t("step1.submitting")
                  : t("step1.submit")}
              </Button>
              <Link
                href="/login"
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-300 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("step1.backToLogin")}
              </Link>
            </CardFooter>
          </>
        ) : (
          <>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  step2Form.handleSubmit();
                }}
              >
                <div className="flex flex-col gap-4">
                  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
                    <p className="text-sm text-slate-300">
                      Email: <span className="text-blue-400">{email}</span>
                    </p>
                  </div>

                  <step2Form.Field
                    name="otp"
                    validators={{
                      onChange: ({ value }) => {
                        if (!value) return t("validation.otpRequired");
                        if (value.length < 6) return t("validation.otpMin");
                        return undefined;
                      },
                    }}
                  >
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor="otp" className="text-slate-200">
                          {t("step2.otp")}
                        </Label>
                        <Input
                          id="otp"
                          type="text"
                          placeholder={t("step2.otpPlaceholder")}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          maxLength={6}
                          className="bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-sm text-red-400">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </div>
                    )}
                  </step2Form.Field>

                  <step2Form.Field
                    name="newPassword"
                    validators={{
                      onChange: ({ value }) => {
                        if (!value) return t("validation.passwordRequired");
                        if (value.length < 6)
                          return t("validation.passwordMin");
                        return undefined;
                      },
                    }}
                  >
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor="newPassword" className="text-slate-200">
                          {t("step2.newPassword")}
                        </Label>
                        <Input
                          id="newPassword"
                          type="password"
                          placeholder={t("step2.newPasswordPlaceholder")}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-blue-500 focus:ring-blue-500/20"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-sm text-red-400">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </div>
                    )}
                  </step2Form.Field>

                  <step2Form.Field
                    name="confirmPassword"
                    validators={{
                      onChangeListenTo: ["newPassword"],
                      onChange: ({ value, fieldApi }) => {
                        if (!value) return t("validation.passwordRequired");
                        if (
                          value !== fieldApi.form.getFieldValue("newPassword")
                        ) {
                          return t("validation.passwordMismatch");
                        }
                        return undefined;
                      },
                    }}
                  >
                    {(field) => (
                      <div className="grid gap-2">
                        <Label
                          htmlFor="confirmPassword"
                          className="text-slate-200"
                        >
                          {t("step2.confirmPassword")}
                        </Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          placeholder={t("step2.confirmPasswordPlaceholder")}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-blue-500 focus:ring-blue-500/20"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-sm text-red-400">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </div>
                    )}
                  </step2Form.Field>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none"
                disabled={resetPassword.isPending}
                onClick={() => step2Form.handleSubmit()}
              >
                {resetPassword.isPending
                  ? t("step2.submitting")
                  : t("step2.submit")}
              </Button>
              <div className="flex items-center justify-between w-full gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(1)}
                  className="text-slate-400 hover:text-slate-300"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t("step2.backToStep1")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => requestOTP.mutate({ email })}
                  disabled={requestOTP.isPending}
                  className="text-blue-400 hover:text-blue-300"
                >
                  {t("step2.resendOtp")}
                </Button>
              </div>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
