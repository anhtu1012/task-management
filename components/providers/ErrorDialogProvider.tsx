"use client";

import { createContext, useContext, useState, useCallback } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AlertCircle, Copy, X } from "lucide-react";
import { toast } from "sonner";

interface ErrorDialogContextType {
  showError: (error: string, title?: string) => void;
  hideError: () => void;
}

const ErrorDialogContext = createContext<ErrorDialogContextType | undefined>(
  undefined
);

export function ErrorDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorTitle, setErrorTitle] = useState("Error");

  const showError = useCallback((error: string, title = "Error Occurred") => {
    setErrorMessage(error);
    setErrorTitle(title);
    setOpen(true);
  }, []);

  const hideError = useCallback(() => {
    setOpen(false);
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(errorMessage);
    toast.success("Error message copied to clipboard");
  };

  return (
    <ErrorDialogContext.Provider value={{ showError, hideError }}>
      {children}
      
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent 
          side="bottom" 
          className="h-[60vh] px-0 pb-0 border-t-4 border-red-500"
        >
          {/* Terminal Header */}
          <div className="px-6 pb-4 border-b border-border">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 text-destructive text-lg font-mono">
                <AlertCircle className="h-5 w-5" />
                {errorTitle}
              </SheetTitle>
              <SheetDescription className="font-mono text-xs">
                An error occurred while processing your request
              </SheetDescription>
            </SheetHeader>
          </div>

          {/* Terminal Content */}
          <div className="relative h-[calc(100%-120px)] px-6 py-4 overflow-auto">
            <div className="bg-slate-950 text-green-400 p-6 rounded-lg font-mono text-sm h-full overflow-auto">
              {/* Terminal prompt */}
              <div className="flex items-start gap-3 mb-3">
                <span className="text-red-400 text-xl">❯</span>
                <div className="flex-1">
                  <div className="text-slate-400 mb-2">Error Details:</div>
                  <pre className="whitespace-pre-wrap break-words leading-relaxed text-green-300">
                    {errorMessage}
                  </pre>
                </div>
              </div>
              
              {/* Blinking cursor effect */}
              <div className="flex items-center gap-2 mt-4">
                <span className="text-blue-400">$</span>
                <span className="inline-block w-2 h-4 bg-green-400 animate-pulse"></span>
              </div>
            </div>
            
            {/* Copy button - floating */}
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="absolute top-6 right-8 h-8 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300"
              title="Copy error message"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>

          {/* Terminal Footer */}
          <div className="border-t bg-slate-950 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                Error
              </span>
              <span className="text-slate-600">|</span>
              <span>{errorMessage.split('\n').length} lines</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              Press ESC or click to close
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </ErrorDialogContext.Provider>
  );
}

export function useErrorDialog() {
  const context = useContext(ErrorDialogContext);
  if (!context) {
    throw new Error("useErrorDialog must be used within ErrorDialogProvider");
  }
  return context;
}
