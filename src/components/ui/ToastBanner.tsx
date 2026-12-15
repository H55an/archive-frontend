"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  type: "success" | "error" | "info";
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function ToastBanner({ toast, onClose }: ToastBannerProps) {
  if (!toast) return null;

  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-900",
    info: "border-sky-200 bg-sky-50 text-sky-900",
  }[toast.type];

  const Icon = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
  }[toast.type];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-xs ${styles}`}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{toast.text}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق الإشعار"
        className="rounded p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
