import type { Metadata } from "next";
import { Suspense } from "react";
import { ViolationDetailClient } from "@/components/public/ViolationDetailClient";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export const metadata: Metadata = {
  title: "تفاصيل سجل الانتهاك",
  description:
    "عرض التفاصيل الكاملة والأدلة التوثيقية لانتهاك موثق ومنشور في منصة أرشيف.",
};

async function ViolationDetailResolver({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ViolationDetailClient id={decodeURIComponent(id)} />;
}

export default function ViolationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="detail" />}>
      <ViolationDetailResolver params={params} />
    </Suspense>
  );
}
