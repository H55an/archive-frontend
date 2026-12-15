import Link from "next/link";
import { ArrowLeft, Calendar, EyeOff, MapPin } from "lucide-react";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import type { PublicViolation } from "@/types/violation";

interface ViolationCardProps {
  violation: PublicViolation;
}

export function ViolationCard({ violation }: ViolationCardProps) {
  const hasSensitiveMedia = violation.evidence.some((item) => item.isSensitive);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-slate-300 hover:shadow-md">
      <div>
        {/* Meta Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500">
            {violation.id}
          </span>
          <VerificationBadge level={violation.verificationLevel} />
        </div>

        {/* Category Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <CategoryBadge category={violation.categories.primary} variant="primary" />
          {violation.categories.secondary.map((sec) => (
            <CategoryBadge key={sec} category={sec} variant="secondary" />
          ))}
          {hasSensitiveMedia && (
            <span className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-900">
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              <span>أدلة حساسة</span>
            </span>
          )}
        </div>

        {/* Title & Summary */}
        <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
          <Link
            href={`/violations/${violation.id}`}
            className="transition-colors hover:text-[#1E3A5F]"
          >
            {violation.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {violation.summary}
        </p>
      </div>

      {/* Footer Info */}
      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>
              {violation.location.governorate} — {violation.location.district}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="tabular-nums">{violation.incidentDate}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            {violation.impact.killed > 0 && (
              <span className="rounded bg-red-50 px-2 py-0.5 text-red-900">
                قتلى: {violation.impact.killed}
              </span>
            )}
            {violation.impact.injured > 0 && (
              <span className="rounded bg-red-50 px-2 py-0.5 text-red-800">
                مصابون: {violation.impact.injured}
              </span>
            )}
            {violation.impact.detained > 0 && (
              <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-900">
                محتجزون: {violation.impact.detained}
              </span>
            )}
            {violation.impact.facilitiesDamaged > 0 && (
              <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                منشآت: {violation.impact.facilitiesDamaged}
              </span>
            )}
          </div>

          <Link
            href={`/violations/${violation.id}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#1E3A5F] hover:underline"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
