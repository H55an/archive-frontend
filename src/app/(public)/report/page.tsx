import type { Metadata } from "next";
import { PublicReportForm } from "@/components/public/PublicReportForm";

export const metadata: Metadata = {
  title: "الإبلاغ عن انتهاك",
  description:
    "نموذج الإبلاغ العام في منصة أرشيف لإرسال الوقائع والأدلة حول انتهاكات الحوثيين مباشرة إلى فريق التحقق.",
};

export default function ReportPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          نموذج الإبلاغ العام عن انتهاك
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          أرسل عبر منصة أرشيف ما لديك من معلومات أو وثائق حول أي انتهاك ارتكبه
          الحوثيون. يُحفظ البلاغ مباشرة في قائمة المراجعة كمسودة خارجية ليخضع
          للتدقيق والتحقق المهني قبل أي نشر عام.
        </p>
      </div>

      <PublicReportForm />
    </div>
  );
}
