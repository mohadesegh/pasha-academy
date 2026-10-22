"use client";

import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";

/**
 * Branded loading screen for route transitions. It stays invisible for the first moment
 * (see .page-loader in globals.css), so it only appears when a page is actually slow.
 */
export function PageLoader({ className }: { className?: string }) {
  const { locale } = useLocale();
  const fa = locale === "fa";
  return (
    <div role="status" aria-label={fa ? "در حال بارگذاری صفحه" : "Loading the page"} className={cn("page-loader grid place-items-center px-6", className ?? "min-h-[60vh] py-16")}>
      <div className="relative grid h-28 w-28 place-items-center">
        <span className="absolute inset-0 rounded-full border-2 border-gold-200/60" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold-500 border-r-gold-500/40 [animation-duration:1.1s]" />
        <span className="absolute inset-3 rounded-full bg-[#06142a] shadow-lift" />
        <LogoMark className="relative h-14 w-14" />
      </div>
    </div>
  );
}
