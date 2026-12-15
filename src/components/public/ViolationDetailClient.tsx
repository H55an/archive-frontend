"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  FileCheck2,
  Lock,
  MapPin,
  ShieldAlert,
  Tag,
  UserX,
} from "lucide-react";
import {
  getPublicViolationById,
  subscribeViolationsChange,
} from "@/services/violationService";
import { SensitiveMediaCard } from "@/components/public/SensitiveMediaCard";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import type { PublicViolation } from "@/types/violation";

interface ViolationDetailClientProps {
  id: string;
}

export function ViolationDetailClient({ id }: ViolationDetailClientProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [violation, setViolation] = useState<PublicViolation | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const record = await getPublicViolationById(id);
      if (!active) return;
      setViolation(record);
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
  }, [id]);

  if (isLoading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (!violation) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="السجل غير متاح للعرض العام"
          description="قد يكون رقم السجل غير صحيح، أو أنه لا يزال قيد المراجعة والتحقق الداخلي ولم يُنشر للجمهور بعد."
          action={
            <Link
              href="/archive"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>العودة إلى الأرشيف</span>
            </Link>
          }
        />
      </div>
    );
  }

  const impactItems = [
    {
      label: "القتلى",
      value: violation.impact.killed,
      icon: UserX,
      tone: "text-red-800 bg-red-50 border-red-200",
    },
    {
      label: "المصابون",
      value: violation.impact.injured,
      icon: Activity,
      tone: "text-red-800 bg-red-50 border-red-200",
    },
    {
      label: "المعتقلون والمحتجزون",
      value: violation.impact.detained,
      icon: Lock,
      tone: "text-amber-900 bg-amber-50 border-amber-200",
    },
    {
      label: "المنشآت المتضررة",
      value: violation.impact.facilitiesDamaged,
      icon: Building2,
      tone: "text-slate-800 bg-slate-100 border-slate-200",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="مسار التنقل" className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#1E3A5F]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/archive" className="hover:text-[#1E3A5F]">
          الأرشيف
        </Link>
        <span>/</span>
        <span className="font-mono font-semibold text-slate-800">
          {violation.id}
        </span>
      </nav>

      {/* Main Dossier Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
              {violation.id}
            </span>
            <CategoryBadge
              category={violation.categories.primary}
              variant="primary"
            />
            {violation.categories.secondary.map((sec) => (
              <CategoryBadge key={sec} category={sec} variant="secondary" />
            ))}
          </div>
          <VerificationBadge level={violation.verificationLevel} />
        </div>

        <h1 className="mt-4 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
          {violation.title}
        </h1>

        <p className="mt-4 rounded-xl border-r-4 border-[#1E3A5F] bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 sm:text-base">
          {violation.summary}
        </p>

        {/* Dates & Subcategories */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>تاريخ الواقعة:</span>
            <strong className="tabular-nums text-slate-900">
              {violation.incidentDate}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileCheck2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>تاريخ التوثيق:</span>
            <strong className="tabular-nums text-slate-900">
              {violation.documentedDate}
            </strong>
          </span>
        </div>

        {violation.categories.subcategories.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>التصنيفات الفرعية:</span>
            </span>
            {violation.categories.subcategories.map((sub) => (
              <span
                key={sub}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
              >
                {sub}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Impact Summary Grid */}
      <section aria-labelledby="impact-heading" className="space-y-3">
        <h2 id="impact-heading" className="text-base font-bold text-slate-900">
          الأضرار والضحايا الموثّقون
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {impactItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    {item.label}
                  </span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-md border ${item.tone}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Details + Location Two-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Full Narrative */}
        <section
          aria-labelledby="details-heading"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <h2
            id="details-heading"
            className="text-base font-bold text-slate-900"
          >
            التفاصيل الكاملة للواقعة
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-700 sm:text-base">
            {violation.details}
          </p>
        </section>

        {/* Geographic Info */}
        <aside
          aria-labelledby="location-heading"
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#1E3A5F]" aria-hidden="true" />
            <h2
              id="location-heading"
              className="text-base font-bold text-slate-900"
            >
              النطاق الجغرافي
            </h2>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">المحافظة</dt>
              <dd className="font-semibold text-slate-900">
                {violation.location.governorate}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">المديرية</dt>
              <dd className="font-semibold text-slate-900">
                {violation.location.district}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">القرية / الحي</dt>
              <dd className="font-semibold text-slate-900">
                {violation.location.village}
              </dd>
            </div>
          </dl>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Compass className="h-4 w-4 text-[#1E3A5F]" aria-hidden="true" />
              <span>الإحداثيات الجغرافية (GPS)</span>
            </div>
            <p className="mt-1.5 font-mono text-xs text-slate-600" dir="ltr">
              {violation.location.lat.toFixed(4)}° N,{" "}
              {violation.location.lng.toFixed(4)}° E
            </p>
          </div>
        </aside>
      </div>

      {/* Evidence & Sensitive Content Section */}
      <section aria-labelledby="evidence-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="evidence-heading"
              className="text-lg font-bold text-slate-900"
            >
              الأدلة والمرفقات التوثيقية ({violation.evidence.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              يُفعَّل التعتيم تلقائياً على الوسائط المصنفة كمحتوى حساس، ويمكنك
              اختيار إظهارها عند الرغبة.
            </p>
          </div>
          {violation.evidence.some((e) => e.isSensitive) && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-900">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>يحتوي السجل على مواد حساسة معتمة</span>
            </span>
          )}
        </div>

        {violation.evidence.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            لا توجد مرفقات بصرية منشورة لهذا السجل حفاظاً على سرية المصادر.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {violation.evidence.map((item) => (
              <SensitiveMediaCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Back link */}
      <div className="pt-2">
        <Link
          href="/archive"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] hover:underline"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى الأرشيف</span>
        </Link>
      </div>
    </div>
  );
}
