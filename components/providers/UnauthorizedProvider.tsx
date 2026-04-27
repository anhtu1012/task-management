"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { clearAuthData } from "@/redux/store/slices/loginSlice";
import { AxiosService } from "@/apis/axios.base";
import { useTranslations } from "next-intl";

interface UnauthorizedContextType {
  showUnauthorized: (message: string) => void;
  hideUnauthorized: () => void;
}

const UnauthorizedContext = createContext<UnauthorizedContextType | undefined>(
  undefined,
);

export function UnauthorizedProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();
  const dispatch = useDispatch();
  const t = useTranslations("auth.error");
  const tCommon = useTranslations("common");

  const showUnauthorized = useCallback((message: string) => {
    setErrorMessage(message);
    setOpen(true);
  }, []);

  const hideUnauthorized = useCallback(() => {
    setOpen(false);
  }, []);

  const handleLogout = async () => {
    try {
      await AxiosService.getInstance().logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      dispatch(clearAuthData());
      setOpen(false);
      router.push("/login");
    }
  };

  // Listen for unauthorized events from axios interceptor
  useEffect(() => {
    const handleUnauthorizedEvent = (event: CustomEvent) => {
      const { message } = event.detail;
      showUnauthorized(message);
    };

    window.addEventListener(
      "unauthorized",
      handleUnauthorizedEvent as EventListener,
    );

    return () => {
      window.removeEventListener(
        "unauthorized",
        handleUnauthorizedEvent as EventListener,
      );
    };
  }, [showUnauthorized]);

  return (
    <UnauthorizedContext.Provider
      value={{ showUnauthorized, hideUnauthorized }}
    >
      {children}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md dark:bg-slate-900 dark:border-slate-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              {t("title")}
            </DialogTitle>
            <DialogDescription className="dark:text-slate-400">
              {t("description")}
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-300 whitespace-pre-wrap">
              {errorMessage}
            </p>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="dark:bg-slate-800 dark:text-white dark:border-slate-600 dark:hover:bg-slate-700"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              onClick={handleLogout}
              className="gap-2 bg-red-600 hover:bg-red-700 text-white"
            >
              <LogOut className="h-4 w-4" />
              {t("logoutAndLogin")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </UnauthorizedContext.Provider>
  );
}

export function useUnauthorized() {
  const context = useContext(UnauthorizedContext);
  if (!context) {
    throw new Error("useUnauthorized must be used within UnauthorizedProvider");
  }
  return context;
}
