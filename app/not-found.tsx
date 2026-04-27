"use client";

import { Button } from "@/components/ui/button";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const router = useRouter();
  const t = useTranslations("common.errors.notFound");
  const tCommon = useTranslations("common.errors");
  const tCopyright = useTranslations("common");

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden p-8 text-center space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-full scale-150 opacity-50 blur-xl"></div>
          <div className="relative bg-blue-100 dark:bg-blue-900/50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileQuestion className="w-12 h-12 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            {t("title")}
          </h1>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            {t("subtitle")}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">{t("message")}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {tCommon("goBack")}
          </Button>

          <Link href="/" passHref>
            <Button className="w-full sm:w-auto flex items-center gap-2">
              <Home className="w-4 h-4" />
              {tCommon("goHome")}
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-8 text-gray-400 text-sm">
        {tCopyright.rich("copyright", {
          year: new Date().getFullYear(),
        })}
      </div>
    </div>
  );
}
