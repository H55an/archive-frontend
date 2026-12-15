import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CATEGORIES } from "@/constants/taxonomy";
import { CategoryIcon } from "@/components/ui/CategoryBadge";
import type { PrimaryCategory } from "@/types/violation";

interface CategoryCardsGridProps {
  byCategory: Record<PrimaryCategory, number>;
}

export function CategoryCardsGrid({ byCategory }: CategoryCardsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CATEGORIES.map((category) => {
        const count = byCategory[category.id] ?? 0;
        return (
          <Link
            key={category.id}
            href={`/archive?category=${category.id}`}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#1E3A5F]/40 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-[#1E3A5F] transition-colors group-hover:bg-[#1E3A5F] group-hover:text-white">
                  <CategoryIcon category={category.id} className="h-5 w-5" />
                </span>
                <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold tabular-nums text-red-900">
                  {count} {count === 1 ? "سجل" : "سجلات"}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-[#1E3A5F]">
                {category.label}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {category.description}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-semibold text-[#1E3A5F]">
              <span>استعراض سجلات {category.shortLabel}</span>
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
