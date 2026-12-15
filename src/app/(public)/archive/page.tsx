import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchivePortalClient } from "@/components/public/ArchivePortalClient";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export const metadata: Metadata = {
  title: "الأرشيف والبحث",
  description:
    "ابحث في سجلات منصة أرشيف لانتهاكات الحوثيين الموثقة وصفِّ النتائج حسب التصنيف والمحافظة والسنة ومستوى الموثوقية.",
};

export default function ArchivePage() {
  return (
    <Suspense fallback={<LoadingSkeleton variant="page" />}>
      <ArchivePortalClient />
    </Suspense>
  );
}
