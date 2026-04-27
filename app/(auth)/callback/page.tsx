"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useGoogleCallback } from "./_hooks/useGoogleCallback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "next-intl";

function CallbackContent() {
  const t = useTranslations("auth.callback");
  const searchParams = useSearchParams();
  const googleCallbackMutation = useGoogleCallback();
  const hasCalledRef = useRef(false); // Track if we've already called the mutation

  useEffect(() => {
    // Prevent duplicate calls (React StrictMode runs useEffect twice in dev)
    if (hasCalledRef.current) {
      console.log("Callback already executed, skipping...");
      return;
    }

    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
      // Handle OAuth error
      console.error("OAuth error:", error);
      hasCalledRef.current = true;
      googleCallbackMutation.mutate(""); // Will trigger error handler
      return;
    }

    if (code) {
      // Mark as called BEFORE calling mutation to prevent race condition
      hasCalledRef.current = true;
      console.log("Calling googleCallback mutation with code:", code);
      googleCallbackMutation.mutate(code);
    } else {
      console.log("No code found in URL");
    }
  }, [searchParams, googleCallbackMutation]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <Card className="w-full max-w-sm relative z-10 bg-slate-950/30 backdrop-blur-md border-slate-800/50 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-white text-center">
            {googleCallbackMutation.isPending
              ? t("processing")
              : googleCallbackMutation.isError
              ? t("failed")
              : t("loggingIn")}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CallbackPage() {
  const t = useTranslations("auth.callback");
  return (
    <Suspense
      fallback={
        <div className="w-full h-full flex items-center justify-center">
          <Card className="w-full max-w-sm relative z-10 bg-slate-950/30 backdrop-blur-md border-slate-800/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-white text-center">
                {t("loading")}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </CardContent>
          </Card>
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
