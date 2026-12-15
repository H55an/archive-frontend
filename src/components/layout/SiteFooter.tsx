import Link from "next/link";
import { Scale, ShieldCheck } from "lucide-react";
import { PLATFORM_NAME, PLATFORM_SHORT_NAME } from "@/constants/taxonomy";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-100/80 text-slate-700">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Column 1: About */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1E3A5F] text-white">
                <Scale className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-slate-900">
                {PLATFORM_SHORT_NAME}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              {PLATFORM_NAME} — منصة حقوقية مستقلة متخصصة في رصد وتصنيف والتحقق
              من انتهاكات الحوثيين في اليمن وحفظ الأدلة وفق المعايير الدولية
              للعدالة والإنصاف.
            </p>
          </div>

          {/* Column 2: Public Links */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">روابط المنصة</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-600 transition-colors hover:text-[#1E3A5F]"
                >
                  الصفحة الرئيسية والإحصاءات
                </Link>
              </li>
              <li>
                <Link
                  href="/archive"
                  className="text-slate-600 transition-colors hover:text-[#1E3A5F]"
                >
                  الأرشيف والبحث المتقدم
                </Link>
              </li>
              <li>
                <Link
                  href="/methodology"
                  className="text-slate-600 transition-colors hover:text-[#1E3A5F]"
                >
                  المنهجية ومعايير التحقق
                </Link>
              </li>
              <li>
                <Link
                  href="/report"
                  className="text-slate-600 transition-colors hover:text-red-800"
                >
                  الإبلاغ عن انتهاك
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Ethics & Quiet Team Portal Link */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              الشفافية وحماية الشهود
            </h2>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]"
                aria-hidden="true"
              />
              <span>
                لا يُنشر أي سجل في الأرشيف العام إلا بعد استكمال دورة التحقق
                الثلاثية ومراجعة التعتيم لحماية خصوصية الضحايا والشهود.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 {PLATFORM_NAME}. جميع البيانات الموثقة متاحة لأغراض الرصد والعدالة.</p>
          <Link
            href="/admin"
            className="text-slate-500 underline-offset-4 transition-colors hover:text-slate-800 hover:underline"
          >
            بوابة الفريق
          </Link>
        </div>
      </div>
    </footer>
  );
}
