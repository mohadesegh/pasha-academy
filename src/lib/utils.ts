import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Persian percent sign for use right after a number. The right-to-left mark in front keeps the sign
 * on the left of the digits; without it the bidi algorithm treats it as part of the (left-to-right) number.
 */
export const FA_PERCENT = "\u200f٪";

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
export function toFa(value: string | number) {
  return String(value).replace(/\d/g, (d) => faDigits[Number(d)]);
}

export function formatNumber(n: number) {
  return toFa(n.toLocaleString("en-US")).replace(/,/g, "٬");
}

export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(d));
}

export function formatDateTime(d: Date | string) {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${toFa(bytes)} B`;
  if (bytes < 1024 * 1024) return `${toFa((bytes / 1024).toFixed(0))} KB`;
  return `${toFa((bytes / 1024 / 1024).toFixed(1))} MB`;
}

export function trackingCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `PA-${out}`;
}

export function splitList(value: string | null | undefined) {
  return (value ?? "")
    .split(/[,،]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function siteUrl(path = "") {
  let base = process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` :
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  if (!/^https?:\/\//i.test(base)) base = `https://${base}`;
  base = base.replace(/\/$/, "");
  return `${base}${path}`;
}

/** Public, indexable URL for a localized page. Persian keeps the established clean URLs. */
export function localizedPath(path: string, locale: string) {
  const normalized = path === "/" ? "" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return locale === "en" ? `/en${normalized || ""}` : normalized || "/";
}

export function localizedAlternates(path: string, locale: string) {
  const fa = localizedPath(path, "fa");
  const en = localizedPath(path, "en");
  return {
    canonical: localizedPath(path, locale),
    languages: { "fa-IR": fa, en, "x-default": fa },
  };
}
