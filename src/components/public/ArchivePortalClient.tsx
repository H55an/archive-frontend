"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORY_MAP, GOVERNORATES, VERIFICATION_MAP } from "@/constants/taxonomy";
import {
  listPublicViolations,
  subscribeViolationsChange,
} from "@/services/violationService";
import {
  ArchiveFilters,
  type ArchiveFilterState,
} from "@/components/public/ArchiveFilters";
import { ViolationCard } from "@/components/public/ViolationCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import type {
  Governorate,
  PrimaryCategory,
  PublicViolation,
  VerificationLevel,
} from "@/types/violation";

function parseCategory(val: string | null): PrimaryCategory | "" {
  if (!val) return "";
  return val in CATEGORY_MAP ? (val as PrimaryCategory) : "";
}

function parseGovernorate(val: string | null): Governorate | "" {
  if (!val) return "";
  return GOVERNORATES.includes(val as Governorate) ? (val as Governorate) : "";
}

function parseVerification(val: string | null): VerificationLevel | "" {
  if (!val) return "";
  return val in VERIFICATION_MAP ? (val as VerificationLevel) : "";
}

export function ArchivePortalClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [filters, setFilters] = useState<ArchiveFilterState>(() => ({
    search: searchParams.get("q") ?? "",
    category: parseCategory(searchParams.get("category")),
    governorate: parseGovernorate(searchParams.get("governorate")),
    year: searchParams.get("year") ?? "",
    verificationLevel: parseVerification(searchParams.get("verification")),
  }));

  const [isLoading, setIsLoading] = useState(true);
  const [allPublished, setAllPublished] = useState<PublicViolation[]>([]);
  const [results, setResults] = useState<PublicViolation[]>([]);

  // Keep state synced if URL query changes externally (e.g., navigation from homepage category card)
  useEffect(() => {
    setFilters({
      search: searchParams.get("q") ?? "",
      category: parseCategory(searchParams.get("category")),
      governorate: parseGovernorate(searchParams.get("governorate")),
      year: searchParams.get("year") ?? "",
      verificationLevel: parseVerification(searchParams.get("verification")),
    });
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function load() {
      const [all, filtered] = await Promise.all([
        listPublicViolations(),
        listPublicViolations({
          search: filters.search.trim() || undefined,
          category: filters.category || undefined,
          governorate: filters.governorate || undefined,
          year: filters.year ? Number(filters.year) : undefined,
          verificationLevel: filters.verificationLevel || undefined,
        }),
      ]);

      if (!active) return;
      setAllPublished(all);
      setResults(filtered);
      setIsLoading(false);
    }

    void load();
    const unsubscribe = subscribeViolationsChange(() => {
      void load();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [filters]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const v of allPublished) {
      const yr = Number(v.incidentDate.slice(0, 4));
      if (!Number.isNaN(yr)) years.add(yr);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [allPublished]);

  const handleFilterChange = (next: ArchiveFilterState) => {
    setFilters(next);
    const params = new URLSearchParams();
    if (next.search.trim()) params.set("q", next.search.trim());
    if (next.category) params.set("category", next.category);
    if (next.governorate) params.set("governorate", next.governorate);
    if (next.year) params.set("year", next.year);
    if (next.verificationLevel) params.set("verification", next.verificationLevel);

    const qs = params.toString();
    router.replace(qs ? `/archive?${qs}` : "/archive", { scroll: false });
  };

  const handleReset = () => {
    handleFilterChange({
      search: "",
      category: "",
      governorate: "",
      year: "",
      verificationLevel: "",
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          الأرشيف والبحث المتقدم
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          ابحث فورياً في كافة سجلات انتهاكات الحوثيين المنشورة على منصة أرشيف
          وصفِّ النتائج حسب التصنيف، المحافظة، السنة، ومستوى الموثوقية.
        </p>
      </div>

      <ArchiveFilters
        filters={filters}
        availableYears={availableYears}
        resultCount={results.length}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {isLoading ? (
        <LoadingSkeleton variant="cards" count={6} />
      ) : results.length === 0 ? (
        <EmptyState
          title="لم يتم العثور على سجلات مطابقة"
          description="جرّب توسيع نطاق البحث أو مسح بعض الفلاتر لعرض جميع السجلات المنشورة في الأرشيف."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
            >
              إعادة عرض كل السجلات
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((violation) => (
            <ViolationCard key={violation.id} violation={violation} />
          ))}
        </div>
      )}
    </div>
  );
}
