import {
  BookOpen,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Newspaper,
  Users,
} from "lucide-react";
import { CATEGORY_MAP } from "@/constants/taxonomy";
import type { PrimaryCategory } from "@/types/violation";

export function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: PrimaryCategory;
  className?: string;
}) {
  switch (category) {
    case "children":
      return <GraduationCap className={className} aria-hidden="true" />;
    case "religious_intellectual":
      return <BookOpen className={className} aria-hidden="true" />;
    case "humanitarian":
      return <HeartHandshake className={className} aria-hidden="true" />;
    case "women":
      return <Users className={className} aria-hidden="true" />;
    case "freedoms_media":
      return <Newspaper className={className} aria-hidden="true" />;
    case "economic":
      return <Landmark className={className} aria-hidden="true" />;
  }
}

interface CategoryBadgeProps {
  category: PrimaryCategory;
  variant?: "primary" | "secondary";
  className?: string;
}

export function CategoryBadge({
  category,
  variant = "primary",
  className = "",
}: CategoryBadgeProps) {
  const meta = CATEGORY_MAP[category];
  const style =
    variant === "primary"
      ? "bg-slate-900 text-white border-slate-900"
      : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${style} ${className}`}
    >
      <CategoryIcon category={category} className="h-3.5 w-3.5 shrink-0" />
      <span>{meta.shortLabel}</span>
    </span>
  );
}
