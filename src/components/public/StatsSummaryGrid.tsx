import {
  Activity,
  Building2,
  FileCheck2,
  Lock,
  UserX,
} from "lucide-react";
import type { PublicStats } from "@/types/violation";

interface StatsSummaryGridProps {
  stats: PublicStats;
}

export function StatsSummaryGrid({ stats }: StatsSummaryGridProps) {
  const items = [
    {
      label: "الانتهاكات المنشورة",
      value: stats.totalViolations,
      sublabel: "سجل موثّق ومنشور",
      icon: FileCheck2,
      accent: "text-[#1E3A5F]",
      iconBg: "bg-slate-100 text-[#1E3A5F]",
      borderAccent: "border-t-4 border-t-[#1E3A5F]",
    },
    {
      label: "القتلى",
      value: stats.impact.killed,
      sublabel: "ضحية موثّقة",
      icon: UserX,
      accent: "text-red-800",
      iconBg: "bg-red-50 text-red-800",
      borderAccent: "border-t-4 border-t-red-800",
    },
    {
      label: "المصابون",
      value: stats.impact.injured,
      sublabel: "حالة إصابة",
      icon: Activity,
      accent: "text-red-800",
      iconBg: "bg-red-50 text-red-800",
      borderAccent: "border-t-4 border-t-red-700",
    },
    {
      label: "المعتقلون والمحتجزون",
      value: stats.impact.detained,
      sublabel: "حالة احتجاز تعسفي",
      icon: Lock,
      accent: "text-amber-900",
      iconBg: "bg-amber-50 text-amber-900",
      borderAccent: "border-t-4 border-t-amber-700",
    },
    {
      label: "المنشآت المتضررة",
      value: stats.impact.facilitiesDamaged,
      sublabel: "منشأة مدنية ومتضررة",
      icon: Building2,
      accent: "text-slate-900",
      iconBg: "bg-slate-100 text-slate-700",
      borderAccent: "border-t-4 border-t-slate-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm ${item.borderAccent}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {item.label}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.iconBg}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              className={`mt-3 text-3xl font-bold tabular-nums tracking-tight ${item.accent}`}
            >
              {item.value.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-xs text-slate-500">{item.sublabel}</p>
          </div>
        );
      })}
    </div>
  );
}
