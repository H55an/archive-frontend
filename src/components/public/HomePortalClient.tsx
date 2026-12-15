"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, FilePlus2, Search, ShieldCheck } from "lucide-react";
import {
  getPublishedStats,
  listPublicViolations,
  subscribeViolationsChange,
} from "@/services/violationService";
import { CategoryCardsGrid } from "@/components/public/CategoryCardsGrid";
import { StatsSummaryGrid } from "@/components/public/StatsSummaryGrid";
import { ViolationCard } from "@/components/public/ViolationCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import type { PublicStats, PublicViolation } from "@/types/violation";

export function HomePortalClient() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [latestViolations, setLatestViolations] = useState<PublicViolation[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      const [computedStats, publishedList] = await Promise.all([
        getPublishedStats(),
        listPublicViolations(),
      ]);

      if (!active) return;
      setStats(computedStats);
      setLatestViolations(publishedList.slice(0, 6));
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
  }, []);

  return (
    <div>
      {/* Formal Institutional Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-[#1E3A5F]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>توثيق حقوقي متخصص ومفتوح للباحثين والجمهور</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              أرشيف — منصة توثيق انتهاكات الحوثيين
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              منصة حقوقية رقمية مستقلة متخصصة في رصد وتصنيف وتوثيق انتهاكات
              الحوثيين في اليمن وفق منهجية فحص ثلاثية صارمة تحفظ الأدلة وتصون
              سلامة الشهود والضحايا.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/archive"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-900"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>تصفح الأرشيف والبحث</span>
              </Link>
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-red-900"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>أبلغ عن انتهاك</span>
              </Link>
              <Link
                href="/methodology"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                <span>منهجية التحقق</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* Live Public Statistics */}
        <section aria-labelledby="stats-heading" className="space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="stats-heading"
                className="text-xl font-bold text-slate-900"
              >
                الإحصاءات الموثَّقة
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                تُحتسب هذه الأرقام تلقائياً من السجلات المنشورة فقط، مع احتساب كل
                سجل مرة واحدة في الإجمالي دون ازدواجية عدّ.
              </p>
            </div>
          </div>

          {isLoading || !stats ? (
            <LoadingSkeleton variant="stats" />
          ) : (
            <StatsSummaryGrid stats={stats} />
          )}
        </section>

        {/* Six Categories */}
        <section aria-labelledby="categories-heading" className="space-y-4">
          <div>
            <h2
              id="categories-heading"
              className="text-xl font-bold text-slate-900"
            >
              التصنيفات الحقوقية الستة
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              استعرض الانتهاكات الموثقة مصنفةً حسب طبيعة الحق المنتهَك مع إمكانية
              التصفية المتقدمة في الأرشيف.
            </p>
          </div>

          {isLoading || !stats ? (
            <LoadingSkeleton variant="cards" count={6} />
          ) : (
            <CategoryCardsGrid byCategory={stats.byCategory} />
          )}
        </section>

        {/* Latest Published Violations */}
        <section aria-labelledby="latest-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="latest-heading"
                className="text-xl font-bold text-slate-900"
              >
                أحدث الانتهاكات المنشورة
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                آخر السجلات التي استكملت دورة التحقق الثلاثية وأصبحت متاحة
                للاطلاع العام.
              </p>
            </div>

            <Link
              href="/archive"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:underline"
            >
              <span>عرض الأرشيف الكامل</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <LoadingSkeleton variant="cards" count={3} />
          ) : latestViolations.length === 0 ? (
            <EmptyState
              title="لا توجد سجلات منشورة حالياً"
              description="لم يتم نشر أي سجلات في الأرشيف العام بعد."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {latestViolations.map((violation) => (
                <ViolationCard key={violation.id} violation={violation} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
