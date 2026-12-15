import { ShieldCheck } from "lucide-react";
import { VERIFICATION_MAP } from "@/constants/taxonomy";
import type { VerificationLevel } from "@/types/violation";

interface VerificationBadgeProps {
  level: VerificationLevel;
  showIcon?: boolean;
  className?: string;
}

export function VerificationBadge({
  level,
  showIcon = true,
  className = "",
}: VerificationBadgeProps) {
  const meta = VERIFICATION_MAP[level];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass} ${className}`}
    >
      {showIcon && <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
}
