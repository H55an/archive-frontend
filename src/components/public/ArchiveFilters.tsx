"use client";

import { FilterX, Search } from "lucide-react";
import {
  CATEGORIES,
  GOVERNORATES,
  VERIFICATION_LEVELS,
} from "@/constants/taxonomy";
import type {
  Governorate,
  PrimaryCategory,
  VerificationLevel,
} from "@/types/violation";

export interface ArchiveFilterState {
  search: string;
  category: PrimaryCategory | "";
  governorate: Governorate | "";
  year: string;
  verificationLevel: VerificationLevel | "";
}

interface ArchiveFiltersProps {
  filters: ArchiveFilterState;
  availableYears: number[];
  resultCount: number;
  onChange: (next: ArchiveFilterState) => void;
  onReset: () => void;
}

export function ArchiveFilters({
  filters,
  availableYears,
  resultCount,
  onChange,
  onReset,
}: ArchiveFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.category ||
      filters.governorate ||
      filters.year ||
      filters.verificationLevel
  );

  return (
    <section
      aria-label="أدوات البحث والفلترة"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        {/* Instant Search */}
        <div className="lg:col-span-4">
          <label
            htmlFor="archive-search"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            بحث نصي فوري
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="archive-search"
              type="search"
              value={filters.search}
              onChange={(e) =>
                onChange({ ...filters, search: e.target.value })
              }
              placeholder="ابحث بالعنوان، رقم السجل، المديرية، أو نوع الانتهاك..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="archive-category"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            التصنيف
          </label>
          <select
            id="archive-category"
            value={filters.category}
            onChange={(e) =>
              onChange({
                ...filters,
                category: e.target.value as PrimaryCategory | "",
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          >
            <option value="">جميع التصنيفات</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.shortLabel}
              </option>
            ))}
          </select>
        </div>

        {/* Governorate Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="archive-governorate"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            المحافظة
          </label>
          <select
            id="archive-governorate"
            value={filters.governorate}
            onChange={(e) =>
              onChange({
                ...filters,
                governorate: e.target.value as Governorate | "",
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          >
            <option value="">جميع المحافظات</option>
            {GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
        </div>

        {/* Year Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="archive-year"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            السنة
          </label>
          <select
            id="archive-year"
            value={filters.year}
            onChange={(e) => onChange({ ...filters, year: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          >
            <option value="">جميع السنوات</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        {/* Verification Level Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="archive-verification"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            مستوى الموثوقية
          </label>
          <select
            id="archive-verification"
            value={filters.verificationLevel}
            onChange={(e) =>
              onChange({
                ...filters,
                verificationLevel: e.target.value as VerificationLevel | "",
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          >
            <option value="">كل المستويات</option>
            {VERIFICATION_LEVELS.map((level) => (
              <option key={level.id} value={level.id}>
                {level.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results & Reset Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <p>
          عدد السجلات المطابقة:{" "}
          <strong className="font-bold tabular-nums text-slate-900">
            {resultCount}
          </strong>
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مسح جميع الفلاتر</span>
          </button>
        )}
      </div>
    </section>
  );
}
