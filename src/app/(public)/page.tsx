import type { Metadata } from "next";
import { HomePortalClient } from "@/components/public/HomePortalClient";

export const metadata: Metadata = {
  title: "أرشيف — منصة توثيق انتهاكات الحوثيين",
  description:
    "الصفحة الرئيسية لمنصة أرشيف لتوثيق انتهاكات الحوثيين في اليمن: إحصاءات السجلات المنشورة، التصنيفات الحقوقية الستة، وأحدث الوقائع الموثقة.",
};

export default function HomePage() {
  return <HomePortalClient />;
}
