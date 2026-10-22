"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";

const fa = (n: number) => n.toLocaleString("fa-IR");

/** Excel round-trip for prices: download the sheet, edit the price columns, upload it back. */
export function PriceSheet({ university }: { university?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPending(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/programs/prices", { method: "POST", body });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) throw new Error(json?.error ?? "بارگذاری انجام نشد");
      const { updated, unchanged, unknown } = json.data as { updated: number; unchanged: number; unknown: number };
      setMessage({
        ok: true,
        text: `${fa(updated)} رشته به‌روز شد، ${fa(unchanged)} رشته بدون تغییر بود${unknown ? `، ${fa(unknown)} ردیف با شناسه ناشناخته نادیده گرفته شد` : ""}.`,
      });
      router.refresh();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setPending(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="card mb-6 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-sm font-bold text-navy-900">
          <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          به‌روزرسانی گروهی قیمت‌ها: فایل اکسل را دانلود کنید، ستون‌های قیمت را ویرایش کنید و همان فایل را بارگذاری کنید.
        </p>
        <div className="flex shrink-0 gap-2">
          <a href={`/api/admin/programs/prices${university ? `?university=${encodeURIComponent(university)}` : ""}`} className="btn-outline btn-sm">
            <Download className="h-4 w-4" />
            دانلود اکسل
          </a>
          <button type="button" onClick={() => input.current?.click()} disabled={pending} className="btn-primary btn-sm">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            بارگذاری اکسل
          </button>
          <input ref={input} type="file" accept=".xlsx" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      </div>
      {message && (
        <p role="status" className={`mt-3 text-sm font-bold ${message.ok ? "text-emerald-700" : "text-crimson-600"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
