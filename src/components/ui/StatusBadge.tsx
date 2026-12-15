import { WORKFLOW_STATUS_MAP } from "@/constants/taxonomy";
import type { WorkflowStatus } from "@/types/violation";

interface StatusBadgeProps {
  status: WorkflowStatus;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const meta = WORKFLOW_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass} ${className}`}
    >
      {meta.label}
    </span>
  );
}
