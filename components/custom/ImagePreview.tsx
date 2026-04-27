"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Maximize2, X } from "lucide-react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
  previewClassName?: string;
  showIcon?: boolean;
  triggerOnHover?: boolean;
}

export function ImagePreview({
  src,
  alt,
  className,
  previewClassName,
  showIcon = true,
  triggerOnHover = false,
}: ImagePreviewProps) {
  const [open, setOpen] = React.useState(false);
  const [isHovering, setIsHovering] = React.useState(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (triggerOnHover) {
      setIsHovering(true);
      // Debounce the hover to prevent accidental triggers
      hoverTimeoutRef.current = setTimeout(() => {
        setOpen(true);
      }, 300);
    } else {
      setIsHovering(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (triggerOnHover) {
      setOpen(false);
    }
  };

  React.useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div
          className={cn(
            "relative cursor-pointer group overflow-hidden rounded",
            className,
          )}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <img
            src={src}
            alt={alt}
            className="w-full transition-transform duration-300 group-hover:scale-105"
          />

          {/* Hover Overlay */}
          <div
            className={cn(
              "absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center transition-opacity duration-300",
              isHovering ? "opacity-100" : "opacity-0",
            )}
          >
            {showIcon && (
              <div className="flex flex-col items-center gap-2 text-white">
                <Maximize2 className="w-8 h-8" />
                <p className="text-xs font-medium">Click to preview</p>
              </div>
            )}
          </div>
        </div>
      </DialogTrigger>

      <DialogContent
        className={cn(
          "max-w-[95vw] max-h-[95vh] w-full h-auto p-0 overflow-hidden sm:max-w-[95vw] border-2 border-white/20 bg-transparent shadow-2xl",
          previewClassName,
        )}
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Image Preview</DialogTitle>
        <DialogClose className="absolute top-4 right-4 z-[51] p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors border border-white/20">
          <X className="w-6 h-6" />
          <span className="sr-only">Close</span>
        </DialogClose>
        <div className="relative max-h-[95vh] overflow-auto">
          <img src={src} alt={alt} className="w-full h-auto object-contain" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
