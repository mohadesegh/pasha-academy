"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BookOpen, Building2, GraduationCap, Loader2, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import { PROGRAM_DEGREES, PROGRAM_DEGREE_KEYS, PROGRAM_LANGUAGES, PROGRAM_LANGUAGE_KEYS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { cityName } from "./program-list";

type Options = {
  universities: { id: string; name: string; nameEn: string; city: string }[];
  cities: string[];
  faculties: string[];
  names?: { name: string; nameEn: string | null }[];
};

const MAX_SUGGESTIONS = 8;
const SUGGESTION_ICONS = { program: GraduationCap, university: Building2, faculty: BookOpen };

/** Lower-cases and folds Arabic ي/ك into Persian ی/ک so either keyboard layout finds the same names. */
const fold = (s: string) => s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک");

/**
 * URL-driven filters: every change rewrites the query string and the server page re-queries.
 * `fields` picks which controls to show (the scholarship list uses a smaller set).
 */
export function ProgramFilters({
  options,
  fields = ["city", "university", "degree", "faculty", "language", "price", "scholarship", "sort"],
}: {
  options: Options;
  fields?: ("city" | "university" | "degree" | "faculty" | "language" | "price" | "scholarship" | "sort")[];
}) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [min, setMin] = useState(params.get("min") ?? "");
  const [max, setMax] = useState(params.get("max") ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Program names for the suggestions are large, so they are fetched once when the search box is first focused.
  const [names, setNames] = useState<{ name: string; nameEn: string | null }[]>(options.names ?? []);
  const namesRequested = useRef(names.length > 0);
  function loadNames() {
    if (namesRequested.current) return;
    namesRequested.current = true;
    fetch("/api/programs/names")
      .then((r) => (r.ok ? r.json() : { names: [] }))
      .then((data: { names: { name: string; nameEn: string | null }[] }) => setNames(data.names))
      .catch(() => (namesRequested.current = false));
  }

  // Everything the search box can match: the visitor's language first, the other language as `alt`,
  // so typing a Latin name on the Persian site (or the reverse) still suggests something.
  const candidates = useMemo(() => {
    const both = (x: { name: string; nameEn: string | null }) => {
      const [text, alt] = locale === "fa" ? [x.name, x.nameEn] : [x.nameEn || x.name, x.name];
      return { text, alt: alt && alt !== text ? alt : null };
    };
    const list = [
      ...names.map((n) => ({ kind: "program" as const, ...both(n) })),
      ...options.universities.map((u) => ({ kind: "university" as const, ...both(u) })),
      ...options.faculties.map((f) => ({ kind: "faculty" as const, text: f, alt: null })),
    ];
    const seen = new Set<string>();
    return list
      .filter((c) => !seen.has(c.text) && seen.add(c.text))
      .map((c) => ({ ...c, folded: fold(c.text), foldedAlt: c.alt ? fold(c.alt) : null }));
  }, [options, names, locale]);

  // Type-ahead: names starting with the typed text first, then names containing it.
  // `text` is the name that matched (it fills the box when picked); `other` is its translation.
  const suggestions = useMemo(() => {
    const needle = fold(q.trim());
    if (!needle) return [];
    const hits = candidates.flatMap((c) => {
      const at = c.folded.indexOf(needle);
      if (at >= 0) return c.folded === needle ? [] : [{ kind: c.kind, text: c.text, other: c.alt, at }];
      const altAt = c.foldedAlt?.indexOf(needle) ?? -1;
      return altAt >= 0 && c.alt && c.foldedAlt !== needle ? [{ kind: c.kind, text: c.alt, other: c.text, at: altAt }] : [];
    });
    const seen = new Set<string>();
    return [...hits.filter((c) => c.at === 0), ...hits.filter((c) => c.at > 0)]
      .filter((c) => !seen.has(c.text) && seen.add(c.text))
      .slice(0, MAX_SUGGESTIONS)
      .map((c) => ({ ...c, len: needle.length }));
  }, [q, candidates]);
  const showSuggestions = open && suggestions.length > 0;

  function pick(text: string) {
    setQ(text);
    setOpen(false);
    setActive(-1);
  }

  function onSearchKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return setOpen(false);
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(suggestions[active].text);
    }
  }

  // The query string we last asked for. `params` lags behind while a navigation is in flight, so
  // building the next URL from it would drop a filter changed a moment earlier (e.g. the search text).
  const target = useRef(params.toString());
  useEffect(() => {
    if (!pending) target.current = params.toString();
  }, [params, pending]);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(target.current);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page"); // any filter change starts from the first page
    target.current = next.toString();
    start(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  // Debounce the free-text and price inputs.
  useEffect(() => {
    const wanted = new URLSearchParams(target.current);
    if (q === (wanted.get("q") ?? "") && min === (wanted.get("min") ?? "") && max === (wanted.get("max") ?? "")) return;
    const id = setTimeout(() => update({ q, min, max }), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, min, max]);

  const has = (f: (typeof fields)[number]) => fields.includes(f);
  const uniLabel = (u: Options["universities"][number]) => (locale === "fa" ? u.name : u.nameEn);
  const activeCount = [...params.keys()].filter((k) => k !== "page" && params.get(k)).length;

  const select = (key: string, label: string, items: { value: string; label: string }[]) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted">{label}</span>
      <select value={params.get(key) ?? ""} onChange={(e) => update({ [key]: e.target.value })} className="input rounded-2xl">
        <option value="">{t.common.all}</option>
        {items.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black text-navy-950">
          <SlidersHorizontal className="h-5 w-5 text-gold-500" />
          {t.programs.filters}
          {pending && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setMin("");
              setMax("");
              target.current = "";
              start(() => router.replace(pathname, { scroll: false }));
            }}
            className="btn btn-sm bg-crimson-500 text-white hover:bg-crimson-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.common.reset}
          </button>
        )}
      </div>

      <div className="relative mb-4">
        <label className="relative block">
          <span className="sr-only">{t.common.search}</span>
          <Search className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-y-1/2 text-muted ltr:left-4 rtl:right-4" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => {
              loadNames();
              setOpen(true);
            }}
            onBlur={() => setOpen(false)}
            onKeyDown={onSearchKey}
            placeholder={t.programs.searchPlaceholder}
            className="input rounded-2xl py-4 ltr:pl-12 rtl:pr-12"
            role="combobox"
            aria-expanded={showSuggestions}
            aria-controls="program-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={showSuggestions && active >= 0 ? `program-suggestion-${active}` : undefined}
            autoComplete="off"
          />
        </label>
        {showSuggestions && (
          <ul id="program-suggestions" role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-white py-2 shadow-xl">
            {suggestions.map((s, i) => {
              const Icon = SUGGESTION_ICONS[s.kind];
              return (
                <li
                  key={s.text}
                  id={`program-suggestion-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // mousedown (not click) so the choice lands before the input's blur closes the list
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(s.text);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn("flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-navy-800", i === active && "bg-navy-50")}
                >
                  <Icon className="h-4 w-4 shrink-0 text-gold-500" />
                  <span className="min-w-0 flex-1 truncate">
                    {s.text.slice(0, s.at)}
                    <mark className="bg-transparent font-black text-navy-950">{s.text.slice(s.at, s.at + s.len)}</mark>
                    {s.text.slice(s.at + s.len)}
                    {s.other && <span className="text-muted"> · {s.other}</span>}
                  </span>
                  {s.kind !== "program" && <span className="shrink-0 text-xs font-bold text-muted">{s.kind === "university" ? t.programs.university : t.programs.faculty}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {has("city") && options.cities.length > 1 && select("city", t.programs.city, options.cities.map((c) => ({ value: c, label: cityName(c, locale) })))}
        {has("university") && select("university", t.programs.university, options.universities.map((u) => ({ value: u.id, label: uniLabel(u) })))}
        {has("degree") && select("degree", t.programs.degree, PROGRAM_DEGREE_KEYS.map((d) => ({ value: d, label: PROGRAM_DEGREES[d][locale] })))}
        {has("faculty") && options.faculties.length > 0 && select("faculty", t.programs.faculty, options.faculties.map((f) => ({ value: f, label: f })))}
        {has("language") && select("language", t.programs.language, PROGRAM_LANGUAGE_KEYS.map((l) => ({ value: l, label: PROGRAM_LANGUAGES[l][locale] })))}
        {has("sort") && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-muted">{t.programs.sort}</span>
            <select value={params.get("sort") ?? ""} onChange={(e) => update({ sort: e.target.value })} className="input rounded-2xl">
              <option value="">{t.programs.sortCheap}</option>
              <option value="expensive">{t.programs.sortExpensive}</option>
              <option value="name">{t.programs.sortName}</option>
            </select>
          </label>
        )}
      </div>

      {(has("price") || has("scholarship")) && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {has("price") && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-muted">{t.programs.minPrice}</span>
                <input value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} inputMode="numeric" dir="ltr" className="input rounded-2xl" placeholder="0" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-muted">{t.programs.maxPrice}</span>
                <input value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} inputMode="numeric" dir="ltr" className="input rounded-2xl" placeholder="70000" />
              </label>
            </>
          )}
          {has("scholarship") && (
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 self-end rounded-2xl border px-4 py-3 text-sm font-bold transition lg:col-span-2",
                params.get("scholarship") === "1" ? "border-gold-400 bg-gold-50 text-navy-950" : "border-line bg-white text-navy-800",
              )}
            >
              <input
                type="checkbox"
                checked={params.get("scholarship") === "1"}
                onChange={(e) => update({ scholarship: e.target.checked ? "1" : "" })}
                className="h-4 w-4 accent-gold-500"
              />
              {t.programs.onlyScholarship}
            </label>
          )}
        </div>
      )}
    </div>
  );
}
