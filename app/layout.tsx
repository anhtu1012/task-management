import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import React from "react";
import ErrorBoundary from "@/components/System/ErrorBoundary";
import Loading from "@/components/System/loading";
import { ReduxProvider } from "./StoreProvider";
import QueryProvider from "./QueryProvider";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorDialogProvider } from "@/components/providers/ErrorDialogProvider";
import { UnauthorizedProvider } from "@/components/providers/UnauthorizedProvider";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: "Task Management",
  description: "Task Management",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await getMessages();
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {" "}
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ReduxProvider>
              <QueryProvider>
                <ErrorDialogProvider>
                  <UnauthorizedProvider>
                    <ErrorBoundary>
                      <React.Suspense fallback={<Loading />}>
                        {children}
                      </React.Suspense>
                    </ErrorBoundary>
                    <Toaster />
                  </UnauthorizedProvider>
                </ErrorDialogProvider>
              </QueryProvider>
            </ReduxProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
