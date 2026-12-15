import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  EyeOff,
  FileEdit,
  Globe,
  ShieldCheck,
} from "lucide-react";
import { VERIFICATION_LEVELS } from "@/constants/taxonomy";
import { VerificationBadge } from "@/components/ui/VerificationBadge";

export const metadata: Metadata = {
  title: "المنهجية ومعايير التحقق",
  description:
    "تعرّف على معايير قبول الأدلة، مستويات الموثوقية الأربعة، ودورة التحقق الثلاثية المعتمدة في منصة أرشيف لتوثيق انتهاكات الحوثيين.",
};

const WORKFLOW_STAGES = [
  {
    step: "1",
    role: "مُدخِل البيانات",
    icon: FileEdit,
    title: "الجمع والتصنيف المبدئي",
    description:
      "يقوم مُدخِل البيانات بتسجيل الواقعة وتصنيفها وتحديد الموقع والإحداثيات والأضرار وإرفاق الأدلة الأولية، أو استكمال السجلات المعادة للتعديل دون امتلاك صلاحية النشر أو الحذف.",
    constraint: "لا يملك صلاحية النشر العام أو حذف السجلات.",
  },
  {
    step: "2",
    role: "المراجع / المحقق الحقوقي",
    icon: ClipboardCheck,
    title: "التحقق الميداني وتقييم الموثوقية",
    description:
      "يفحص المحقق السجلات الواردة في قائمة المراجعة (بما فيها البلاغات العامة الواردة كمسودات خارجية)، ويقاطع الأدلة، ويحدد مستوى الموثوقية، ويدوّن ملاحظاته الداخلية.",
    constraint:
      "يقتصر قراره على خيارين فقط: الإعادة للتعديل أو الاعتماد كجاهز للنشر.",
  },
  {
    step: "3",
    role: "مسؤول النشر (الناشر)",
    icon: Globe,
    title: "مراجعة التعتيم والنشر العام",
    description:
      "يراجع الناشر السجلات المعتمدة للتأكد من سلامة الصياغة وتفعيل التعتيم على الوسائط الحساسة وحماية هوية الشهود، ثم ينفّذ النشر العام أو السحب المؤقت عند الحاجة.",
    constraint:
      "تُسجَّل كل عملية نشر أو سحب مؤقت أو تعديل تعتيم تلقائياً في سجل التدقيق.",
  },
];

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-[#1E3A5F]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>منهجية التوثيق والحوكمة التحريرية</span>
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          معايير قبول الأدلة ودورة التحقق الحقوقي
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          تُعد «أرشيف» منصة حقوقية متخصصة في رصد وتوثيق انتهاكات الحوثيين في
          اليمن وفق معايير تحقق صارمة، وتعتمد منهجية توثيق مؤسسية تفصل بالكامل
          بين جمع المعلومات، والتحقق الحقوقي منها، وقرار النشر العام؛ بما يضمن
          دقة الأرقام وموثوقية الأدلة وحماية الضحايا والشهود من أي مخاطر
          انتقامية.
        </p>
      </section>

      {/* Section 1: Triple-Stage Verification */}
      <section className="mt-10 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            أولاً: دورة التحقق الثلاثية وفصل الصلاحيات
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            لا يمكن لأي فرد نشر سجل انتهاك بمفرده؛ إذ يمر كل ملف عبر ثلاث محطات
            مستقلة وموثقة زمنياً:
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {WORKFLOW_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    المرحلة {stage.step}
                  </span>
                </div>
                <p className="mt-4 text-xs font-semibold text-[#1E3A5F]">
                  {stage.role}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  {stage.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {stage.description}
                </p>
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700">
                  {stage.constraint}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: 4 Verification Levels */}
      <section className="mt-12 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            ثانياً: مستويات الموثوقية المعتمدة
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            يُصنَّف كل سجل منشور وفق درجة التحقق المتوفرة لديه بوضوح أمام
            الباحثين والقراء:
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {VERIFICATION_LEVELS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <VerificationBadge level={item.id} />
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {item.description}
              </p>
              <p className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-slate-800">معيار القبول:</strong>{" "}
                  {item.criteria}
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Evidence Acceptance, Sensitive Blur & Counting Policy */}
      <section className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 text-slate-900">
            <EyeOff className="h-5 w-5 text-red-800" aria-hidden="true" />
            <h2 className="text-base font-bold">
              حماية المصادر والتعامل مع المحتوى الحساس
            </h2>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
            <li>
              • تُحجب الأسماء الصريحة للشهود والأطفال والمعلومات الكاشفة للهوية
              قبل النشر العام.
            </li>
            <li>
              • تُعتَّم الوسائط الميدانية المصنّفة كـ «محتوى حساس» تلقائياً
              لإتاحة حرية المشاهدة الواعية للزائر عبر زر «إظهار المحتوى».
            </li>
            <li>
              • تبقى الملاحظات الداخلية بين المحققين وسجلات التعديل محصورة داخل
              بوابة الفريق ولا تُعرض للجمهور.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 text-slate-900">
            <ShieldCheck
              className="h-5 w-5 text-[#1E3A5F]"
              aria-hidden="true"
            />
            <h2 className="text-base font-bold">دقة العدادات والإحصاءات العامة</h2>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
            <li>
              • تُحسب كافة الإحصاءات المعروضة في البوابة العامة تلقائياً من
              السجلات المعتمدة والمنشورة فقط، ولا تدخل المسودات أو البلاغات قيد
              المراجعة في الأرقام المعلنة.
            </li>
            <li>
              • عند ارتباط واقعة واحدة بأكثر من تصنيف حقوقي، تُحتسب الواقعة ضمن
              عداد كل تصنيف على حدة لتسهيل البحث، لكنها تُحتسب{" "}
              <strong className="text-slate-900">مرة واحدة فقط</strong> في
              العداد الإجمالي للانتهاكات والأضرار منعاً لأي ازدواجية عدّ.
            </li>
          </ul>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-lg font-bold">هل لديك معلومات أو وثائق حول انتهاك؟</h2>
          <p className="mt-1 text-sm text-slate-300">
            يُحال كل بلاغ عام مباشرة إلى فريق التحقق كمسودة خارجية تخضع للمراجعة
            والحماية الكاملة.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/report"
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            <span>أبلغ عن انتهاك</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/archive"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
          >
            <span>تصفح الأرشيف</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
