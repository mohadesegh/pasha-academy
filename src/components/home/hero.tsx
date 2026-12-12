"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, ChevronDown, GraduationCap, Search, ShieldCheck, Sparkles } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import { PROGRAM_DEGREES, PROGRAM_DEGREE_KEYS, PROGRAM_LANGUAGES, PROGRAM_LANGUAGE_KEYS } from "@/lib/constants";
import { localizedPath } from "@/lib/utils";

type University = { id: string; name: string; nameEn: string };

export function Hero({ universities }: { universities: University[] }) {
  const { locale } = useLocale();
  const Arrow = locale === "fa" ? ArrowLeft : ArrowRight;
  const copy = locale === "fa" ? {
    eyebrow: "پلتفرم انتخاب دانشگاه در ترکیه",
    titleA: "دانشگاه مناسب تو،",
    titleB: "با شهریه‌ای که می‌توانی بپردازی",
    lead: "رشته، دانشگاه و بورسیه‌ها را با اطلاعات واقعی مقایسه کن؛ سپس پرونده پذیرشت را با همراهی پاشا آکادمی جلو ببر.",
    searchTitle: "از همین‌جا دانشگاهت را پیدا کن",
    searchLead: "چهار انتخاب کوتاه، برای رسیدن به گزینه‌های مناسب‌تر",
    university: "دانشگاه", allUniversities: "همه دانشگاه‌ها",
    degree: "مقطع تحصیلی", allDegrees: "همه مقاطع",
    language: "زبان تحصیل", allLanguages: "همه زبان‌ها",
    budget: "حداکثر شهریه سالانه", budgetPlaceholder: "مثلاً 8000 دلار",
    submit: "نمایش رشته‌های مناسب", browse: "مشاهده همه دانشگاه‌ها",
    proof: ["مقایسه شهریه و بورسیه", "پذیرش بدون آزمون دانشگاه‌های خصوصی", "پیگیری آنلاین پرونده"],
    resultLabel: "نتیجه انتخاب هوشمند", result: "۳ دانشگاه مناسب پیدا شد",
  } : {
    eyebrow: "University matching platform in Türkiye",
    titleA: "The right university,", titleB: "within a budget that works",
    lead: "Compare real programs, tuition and scholarships, then manage your admission journey with Pasha Academy.",
    searchTitle: "Find your university here", searchLead: "Four quick choices to narrow down the right programs",
    university: "University", allUniversities: "All universities",
    degree: "Degree", allDegrees: "All degrees",
    language: "Study language", allLanguages: "All languages",
    budget: "Maximum yearly tuition", budgetPlaceholder: "e.g. 8000 USD",
    submit: "Show matching programs", browse: "Browse all universities",
    proof: ["Compare tuition & scholarships", "No-exam private admission", "Track your application online"],
    resultLabel: "Smart match result", result: "3 universities matched",
  };
  const selectClass = "h-14 w-full appearance-none bg-transparent px-4 pe-10 text-sm font-extrabold text-navy-950 outline-none";

  return (
    <section className="relative overflow-hidden border-b border-line bg-white pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[430px] bg-[radial-gradient(circle_at_70%_10%,rgba(222,175,82,.18),transparent_42%),radial-gradient(circle_at_15%_35%,rgba(18,159,152,.09),transparent_35%)]" aria-hidden />
      <div className="container-x relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-sm font-extrabold text-gold-600"><Sparkles className="h-4 w-4" />{copy.eyebrow}</p>
            <h1 className="mt-5 text-[2.65rem] font-black leading-[1.22] tracking-[-.035em] text-navy-950 sm:text-6xl lg:text-[4.4rem]">
              <span className="block">{copy.titleA}</span><span className="block text-gold-600">{copy.titleB}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg sm:leading-9">{copy.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              {copy.proof.map((item, index) => <span key={item} className="inline-flex items-center gap-2 text-sm font-bold text-navy-800">
                {index === 2 ? <ShieldCheck className="h-4 w-4 text-turquoise-500" /> : <BadgeCheck className="h-4 w-4 text-gold-500" />}{item}
              </span>)}
            </div>
          </div>

          <div className="relative hidden min-h-[310px] lg:block" aria-hidden>
            <div className="absolute inset-x-8 top-3 rotate-3 rounded-[2rem] border border-gold-200 bg-gold-50 p-7 shadow-soft">
              <div className="flex items-center justify-between border-b border-gold-200 pb-5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-950 text-gold-300"><GraduationCap className="h-6 w-6" /></span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-gold-600">PASHA MATCH</span>
              </div>
              <div className="mt-6 space-y-4">{[68, 88, 54].map((width, index) => <div key={width} className="rounded-2xl bg-white p-4 shadow-soft"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-navy-50 text-xs font-black text-navy-900">{index + 1}</span><span className="h-2.5 rounded-full bg-navy-100" style={{ width: `${width}%` }} /></div></div>)}</div>
            </div>
            <div className="absolute bottom-0 left-0 rounded-2xl border border-white bg-navy-950 px-5 py-4 text-white shadow-lift">
              <p className="text-xs text-white/60">{copy.resultLabel}</p><p className="mt-1 font-black text-gold-300">{copy.result}</p>
            </div>
          </div>
        </div>

        <form action={localizedPath("/programs", locale)} method="get" className="relative mt-10 rounded-[1.75rem] border border-navy-100 bg-white p-3 shadow-[0_24px_70px_-32px_rgba(6,20,42,.35)] sm:p-5 lg:mt-14">
          <div className="mb-4 flex flex-col justify-between gap-2 px-2 sm:flex-row sm:items-end">
            <div><h2 className="text-xl font-black text-navy-950 sm:text-2xl">{copy.searchTitle}</h2><p className="mt-1 text-sm text-muted">{copy.searchLead}</p></div>
            <Link href={localizedPath("/universities", locale)} className="inline-flex items-center gap-2 text-sm font-extrabold text-gold-600">{copy.browse}<Arrow className="h-4 w-4" /></Link>
          </div>
          <div className="grid overflow-hidden rounded-2xl border border-line bg-sand-50 lg:grid-cols-[1.15fr_1fr_.9fr_1fr_auto] lg:divide-x lg:divide-x-reverse lg:divide-line">
            <label className="border-b border-line lg:border-b-0"><span className="block px-4 pt-3 text-[11px] font-bold text-muted">{copy.university}</span><span className="relative block"><select name="university" className={selectClass} defaultValue=""><option value="">{copy.allUniversities}</option>{universities.map((u) => <option key={u.id} value={u.id}>{locale === "fa" ? u.name : u.nameEn}</option>)}</select><ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /></span></label>
            <label className="border-b border-line lg:border-b-0"><span className="block px-4 pt-3 text-[11px] font-bold text-muted">{copy.degree}</span><span className="relative block"><select name="degree" className={selectClass} defaultValue=""><option value="">{copy.allDegrees}</option>{PROGRAM_DEGREE_KEYS.map((d) => <option key={d} value={d}>{PROGRAM_DEGREES[d][locale]}</option>)}</select><ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /></span></label>
            <label className="border-b border-line lg:border-b-0"><span className="block px-4 pt-3 text-[11px] font-bold text-muted">{copy.language}</span><span className="relative block"><select name="language" className={selectClass} defaultValue=""><option value="">{copy.allLanguages}</option>{PROGRAM_LANGUAGE_KEYS.map((l) => <option key={l} value={l}>{PROGRAM_LANGUAGES[l][locale]}</option>)}</select><ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /></span></label>
            <label className="border-b border-line lg:border-b-0"><span className="block px-4 pt-3 text-[11px] font-bold text-muted">{copy.budget}</span><input name="max" inputMode="numeric" pattern="[0-9]*" placeholder={copy.budgetPlaceholder} className="h-14 w-full bg-transparent px-4 text-sm font-extrabold text-navy-950 outline-none placeholder:font-medium placeholder:text-muted/60" /></label>
            <button type="submit" className="m-2 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-gold-400 px-6 text-sm font-black text-navy-950 transition hover:bg-gold-300"><Search className="h-5 w-5" />{copy.submit}</button>
          </div>
        </form>
      </div>
    </section>
  );
}
