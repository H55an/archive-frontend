"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { FilePlus2, Menu, Scale, X } from "lucide-react";
import { PLATFORM_SHORT_NAME, PLATFORM_TAGLINE } from "@/constants/taxonomy";

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/archive", label: "الأرشيف" },
  { href: "/methodology", label: "المنهجية" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="hidden items-center gap-1 md:flex"
    >
      {PUBLIC_NAV_LINKS.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-slate-100 text-[#1E3A5F] font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavFallback() {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="hidden items-center gap-1 md:flex"
    >
      {PUBLIC_NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      {PUBLIC_NAV_LINKS.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
              active
                ? "bg-slate-100 text-[#1E3A5F] font-semibold"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-3 text-slate-900 transition-opacity hover:opacity-90"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E3A5F] text-white shadow-xs">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
              {PLATFORM_SHORT_NAME}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {PLATFORM_TAGLINE}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation wrapped in Suspense for Next.js 16 Cache Components */}
        <Suspense fallback={<DesktopNavFallback />}>
          <DesktopNavLinks />
        </Suspense>

        {/* Primary Public Action */}
        <div className="hidden items-center md:flex">
          <Link
            href="/report"
            className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-red-900"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>أبلغ عن انتهاك</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={mobileMenuOpen}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav aria-label="التنقل على الجوال" className="flex flex-col gap-1">
            <Suspense fallback={null}>
              <MobileNavLinks onNavigate={() => setMobileMenuOpen(false)} />
            </Suspense>
            <Link
              href="/report"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-red-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-900"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>أبلغ عن انتهاك</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
