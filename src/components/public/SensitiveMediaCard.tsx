"use client";

import { useState } from "react";
import {
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
} from "lucide-react";
import { EVIDENCE_TYPE_LABELS } from "@/constants/taxonomy";
import type { EvidenceItem } from "@/types/violation";

interface SensitiveMediaCardProps {
  item: EvidenceItem;
}

export function SensitiveMediaCard({ item }: SensitiveMediaCardProps) {
  const [revealed, setRevealed] = useState(false);

  const isBlurred = item.isSensitive && !revealed;
  const isVisualPreview =
    item.url.startsWith("/evidence/") ||
    item.type === "image" ||
    item.type === "video" ||
    item.type === "document";

  const TypeIcon = {
    image: ImageIcon,
    video: Film,
    document: FileText,
    link: Link2,
  }[item.type];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Preview Area */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
        {isVisualPreview && item.url.startsWith("/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.url}
            alt={item.title}
            className={`h-full w-full object-cover transition-all duration-300 ${
              isBlurred
                ? "scale-110 blur-xl brightness-50 select-none pointer-events-none"
                : "scale-100 blur-0 brightness-100"
            }`}
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center transition-all duration-300 ${
              isBlurred ? "blur-lg select-none" : ""
            }`}
          >
            <TypeIcon className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 max-w-xs break-all font-mono text-xs text-slate-600">
              {item.url}
            </p>
          </div>
        )}

        {/* Sensitive Blur Overlay */}
        {isBlurred && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/65 p-5 text-center backdrop-blur-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-900/90 text-white shadow-sm">
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-bold text-white">
              محتوى توثيقي حساس
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-200">
              تم تعتيم هذا الدليل حفاظاً على سلامة المشاهدين وحساسية المواد
              الميدانية.
            </p>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-xs transition-colors hover:bg-slate-100"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>إظهار المحتوى</span>
            </button>
          </div>
        )}

        {/* Re-hide Control once revealed */}
        {item.isSensitive && revealed && (
          <button
            type="button"
            onClick={() => setRevealed(false)}
            className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-slate-900"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>إخفاء المحتوى</span>
          </button>
        )}
      </div>

      {/* Evidence Metadata */}
      <div className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            <TypeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{EVIDENCE_TYPE_LABELS[item.type]}</span>
          </span>
          {item.isSensitive && (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-900">
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              <span>تعتيم مفعّل</span>
            </span>
          )}
        </div>

        <h4 className="mt-2.5 text-sm font-bold text-slate-900">{item.title}</h4>
        {item.description && (
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {item.description}
          </p>
        )}

        {item.type === "link" && item.url.startsWith("http") && !isBlurred && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:underline"
          >
            <span>فتح الرابط المرجعي</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
