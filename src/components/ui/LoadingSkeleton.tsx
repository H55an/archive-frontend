interface LoadingSkeletonProps {
  variant?: "stats" | "cards" | "detail" | "page";
  count?: number;
}

export function LoadingSkeleton({
  variant = "page",
  count = 3,
}: LoadingSkeletonProps) {
  if (variant === "stats") {
    return (
      <div
        aria-label="جارٍ تحميل الإحصاءات"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
      >
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-20 rounded bg-slate-200" />
            <div className="mt-4 h-8 w-14 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div
        aria-label="جارٍ تحميل السجلات"
        className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="flex justify-between">
              <div className="h-5 w-24 rounded bg-slate-200" />
              <div className="h-5 w-20 rounded bg-slate-200" />
            </div>
            <div className="mt-4 h-5 w-full rounded bg-slate-200" />
            <div className="mt-2 h-5 w-3/4 rounded bg-slate-200" />
            <div className="mt-4 h-12 w-full rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div
        aria-label="جارٍ تحميل تفاصيل السجل"
        className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="h-10 w-2/3 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label="جارٍ تحميل المحتوى"
      className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
      <div className="grid gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
