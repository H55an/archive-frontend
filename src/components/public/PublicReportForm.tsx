"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  EyeOff,
  FilePlus2,
  Lock,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_MAP,
  EVIDENCE_TYPE_LABELS,
  GOVERNORATES,
} from "@/constants/taxonomy";
import { submitPublicReport } from "@/services/violationService";
import { ToastBanner, type ToastMessage } from "@/components/ui/ToastBanner";
import type {
  EvidenceType,
  Governorate,
  PrimaryCategory,
} from "@/types/violation";

const DEMO_EVIDENCE_PRESETS = [
  { label: "بدون رابط محدد (معاينة وثيقة محلية)", value: "/evidence/un-report-excerpt.svg" },
  { label: "معاينة صورة ميدانية محلية", value: "/evidence/field-school-damage.svg" },
  { label: "معاينة تسجيل شهادة محلي", value: "/evidence/witness-testimony-video.svg" },
  { label: "معاينة مستند اقتصادي محلي", value: "/evidence/economic-checkpoint-doc.svg" },
];

export function PublicReportForm() {
  const [title, setTitle] = useState("");
  const [primaryCategory, setPrimaryCategory] =
    useState<PrimaryCategory>("humanitarian");
  const [selectedSubs, setSelectedSubs] = useState<string[]>([]);
  const [governorate, setGovernorate] = useState<Governorate>("تعز");
  const [district, setDistrict] = useState("");
  const [village, setVillage] = useState("");
  const [incidentDate, setIncidentDate] = useState("2026-03-14");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");

  const [killed, setKilled] = useState(0);
  const [injured, setInjured] = useState(0);
  const [detained, setDetained] = useState(0);
  const [facilitiesDamaged, setFacilitiesDamaged] = useState(0);

  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceType, setEvidenceType] = useState<EvidenceType>("document");
  const [evidenceUrl, setEvidenceUrl] = useState("/evidence/un-report-excerpt.svg");
  const [evidenceIsSensitive, setEvidenceIsSensitive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const availableSubcategories = CATEGORY_MAP[primaryCategory].subcategories;

  const handleCategoryChange = (next: PrimaryCategory) => {
    setPrimaryCategory(next);
    setSelectedSubs([]);
  };

  const toggleSubcategory = (sub: string) => {
    setSelectedSubs((prev) =>
      prev.includes(sub) ? prev.filter((item) => item !== sub) : [...prev, sub]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    if (!title.trim() || !district.trim() || !summary.trim() || !details.trim()) {
      setToast({
        type: "error",
        text: "يرجى تعبئة الحقول الأساسية المطلوبة (العنوان، المديرية، الملخص، والتفاصيل).",
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitPublicReport({
        title: title.trim(),
        summary: summary.trim(),
        details: details.trim(),
        primaryCategory,
        subcategories: selectedSubs,
        governorate,
        district: district.trim(),
        village: village.trim() || "غير محدد",
        incidentDate,
        impact: {
          killed: Math.max(0, Number(killed) || 0),
          injured: Math.max(0, Number(injured) || 0),
          detained: Math.max(0, Number(detained) || 0),
          facilitiesDamaged: Math.max(0, Number(facilitiesDamaged) || 0),
        },
        evidenceTitle: evidenceTitle.trim() || undefined,
        evidenceType,
        evidenceUrl: evidenceTitle.trim() ? evidenceUrl.trim() : undefined,
        evidenceIsSensitive,
      });

      setSubmittedId(created.id);
    } catch {
      setToast({
        type: "error",
        text: "حدث خطأ غير متوقع أثناء إرسال البلاغ. يرجى المحاولة مرة أخرى.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setTitle("");
    setDistrict("");
    setVillage("");
    setSummary("");
    setDetails("");
    setSelectedSubs([]);
    setKilled(0);
    setInjured(0);
    setDetained(0);
    setFacilitiesDamaged(0);
    setEvidenceTitle("");
    setEvidenceIsSensitive(false);
    setSubmittedId(null);
    setToast(null);
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          تم استلام بلاغك بنجاح وحفظه للمراجعة
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
          أُدرج البلاغ مباشرة في قائمة المراجعة لدى فريق التحقق بصفته{" "}
          <strong className="text-slate-900">بلاغاً عاماً (مسودة خارجية)</strong>
          ، ولن يُنشر للجمهور إلا بعد التحقق الميداني ومراجعة الخصوصية والتعتيم.
        </p>

        <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-6 py-4">
          <span className="text-xs font-medium text-slate-500">
            الرقم المرجعي للبلاغ
          </span>
          <span className="mt-1 font-mono text-xl font-bold text-[#1E3A5F]">
            {submittedId}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>إرسال بلاغ جديد</span>
          </button>
          <Link
            href="/archive"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>تصفح الأرشيف المنشور</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Privacy & Safety Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-sky-950">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A5F]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">سرية البلاغ وسلامة المُبلِّغين</p>
          <p className="text-xs leading-relaxed text-slate-700">
            لا يتطلب هذا النموذج إدخال اسمك الشخصي. تُحفظ جميع البلاغات الواردة
            مباشرة في قائمة المراجعة الداخلية كمسودة خارجية ولا تظهر للجمهور
            قبل استكمال التحقق وإزالة أي بيانات قد تكشف هوية الشهود.
          </p>
        </div>
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />

      {/* Section 1: Basic Info */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          1. البيانات الأساسية للواقعة
        </h2>

        <div>
          <label
            htmlFor="report-title"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            عنوان مختصر للانتهاك <span className="text-red-700">*</span>
          </label>
          <input
            id="report-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: استهداف منشأة مدنية أو احتجاز تعسفي في مديرية..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="report-category"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              التصنيف الرئيسي <span className="text-red-700">*</span>
            </label>
            <select
              id="report-category"
              value={primaryCategory}
              onChange={(e) =>
                handleCategoryChange(e.target.value as PrimaryCategory)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-date"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              تاريخ الواقعة <span className="text-red-700">*</span>
            </label>
            <input
              id="report-date"
              type="date"
              required
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
        </div>

        {/* Subcategories chips */}
        <div>
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            التصنيفات الفرعية (يمكن اختيار أكثر من خيار)
          </span>
          <div className="flex flex-wrap gap-2">
            {availableSubcategories.map((sub) => {
              const active = selectedSubs.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => toggleSubcategory(sub)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        {/* Location */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="report-governorate"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              المحافظة <span className="text-red-700">*</span>
            </label>
            <select
              id="report-governorate"
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value as Governorate)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            >
              {GOVERNORATES.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-district"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              المديرية <span className="text-red-700">*</span>
            </label>
            <input
              id="report-district"
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="مثال: القاهرة، باجل، السبعين..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>

          <div>
            <label
              htmlFor="report-village"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              القرية / الحي
            </label>
            <input
              id="report-village"
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="اسم الحي أو القرية (اختياري)"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
        </div>

        {/* Summary & Details */}
        <div>
          <label
            htmlFor="report-summary"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            ملخص الواقعة <span className="text-red-700">*</span>
          </label>
          <textarea
            id="report-summary"
            rows={2}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="وصف موجز في سطرين لما حدث..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>

        <div>
          <label
            htmlFor="report-details"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            التفاصيل الكاملة <span className="text-red-700">*</span>
          </label>
          <textarea
            id="report-details"
            rows={4}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="اذكر تسلسل الأحداث، التوقيت التقريبي، الأثر على المدنيين أو المنشآت..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>
      </div>

      {/* Section 2: Estimated Impact & Optional Evidence */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          2. الأضرار التقديرية والدليل المرفق (اختياري)
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { id: "imp-killed", label: "القتلى", value: killed, set: setKilled },
            { id: "imp-injured", label: "المصابون", value: injured, set: setInjured },
            { id: "imp-detained", label: "المحتجزون", value: detained, set: setDetained },
            {
              id: "imp-facilities",
              label: "المنشآت المتضررة",
              value: facilitiesDamaged,
              set: setFacilitiesDamaged,
            },
          ].map((field) => (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {field.label}
              </label>
              <input
                id={field.id}
                type="number"
                min={0}
                value={field.value}
                onChange={(e) => field.set(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="report-evidence-title"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              وصف الدليل أو المرفق (إن وجد)
            </label>
            <input
              id="report-evidence-title"
              type="text"
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              placeholder="مثال: صورة لموقع الضرر أو نسخة إشعار رسمي"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>

          <div>
            <label
              htmlFor="report-evidence-type"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              نوع الدليل
            </label>
            <select
              id="report-evidence-type"
              value={evidenceType}
              onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            >
              {(Object.keys(EVIDENCE_TYPE_LABELS) as EvidenceType[]).map((t) => (
                <option key={t} value={t}>
                  {EVIDENCE_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="report-evidence-url"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              رابط الدليل أو اختيار معاينة مرفق
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                id="report-evidence-url"
                type="text"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                dir="ltr"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-800 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
              <select
                aria-label="اختيار معاينة مرفق سريعة"
                value={
                  DEMO_EVIDENCE_PRESETS.some((p) => p.value === evidenceUrl)
                    ? evidenceUrl
                    : ""
                }
                onChange={(e) => {
                  if (e.target.value) setEvidenceUrl(e.target.value);
                }}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-[#1E3A5F] focus:outline-none"
              >
                <option value="">أو اختر معاينة وثائقية محلية...</option>
                {DEMO_EVIDENCE_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-red-200 bg-red-50/60 p-3 text-xs font-semibold text-red-950 sm:col-span-2">
            <input
              type="checkbox"
              checked={evidenceIsSensitive}
              onChange={(e) => setEvidenceIsSensitive(e.target.checked)}
              className="h-4 w-4 rounded border-red-300 accent-red-800"
            />
            <EyeOff className="h-4 w-4 text-red-800" aria-hidden="true" />
            <span>
              يحتوي الدليل على مشاهد مؤلمة أو بيانات حساسة (يُفعَّل التعتيم
              التلقائي عند العرض)
            </span>
          </label>
        </div>
      </div>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>يُرسل البلاغ مباشرة إلى قائمة مراجعة المحققين.</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-red-900 disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "جارٍ حفظ البلاغ..." : "إرسال البلاغ للمراجعة"}</span>
        </button>
      </div>
    </form>
  );
}
