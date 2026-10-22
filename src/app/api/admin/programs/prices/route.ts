import ExcelJS from "exceljs";
import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, unauthorized } from "@/lib/http";
import { revalidateSite } from "@/lib/revalidate";
import { PROGRAM_DEGREES, PROGRAM_LANGUAGES, type ProgramDegree, type ProgramLanguage } from "@/lib/constants";

export const maxDuration = 60;

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Row 1 holds these keys (the upload matches columns by them), row 2 the Persian labels.
const PRICE_KEYS = ["tuition", "cashTotal", "deposit", "prepFee", "scholarshipPrice"] as const;
type PriceKey = (typeof PRICE_KEYS)[number];
const COLUMNS: { key: string; label: string; width: number }[] = [
  { key: "id", label: "شناسه (تغییر ندهید)", width: 28 },
  { key: "university", label: "دانشگاه", width: 26 },
  { key: "name", label: "رشته", width: 38 },
  { key: "nameEn", label: "Program", width: 38 },
  { key: "degree", label: "مقطع", width: 20 },
  { key: "language", label: "زبان", width: 10 },
  { key: "durationYears", label: "مدت (سال)", width: 10 },
  { key: "tuition", label: "شهریه سالانه (دلار)", width: 18 },
  { key: "cashTotal", label: "کل دوره نقدی (دلار)", width: 18 },
  { key: "deposit", label: "پیش‌پرداخت (دلار)", width: 16 },
  { key: "prepFee", label: "سال زبان (دلار)", width: 16 },
  { key: "scholarshipPrice", label: "قیمت بورسیه پاشا (دلار)", width: 22 },
];

/** Downloads every program (or one university's) as an Excel price sheet the admin can edit and upload back. */
export async function GET(req: Request) {
  const user = await apiUser("ADMIN");
  if (!user) return unauthorized();

  const university = new URL(req.url).searchParams.get("university") || undefined;
  const programs = await db.program.findMany({
    where: university ? { universityId: university } : undefined,
    orderBy: [{ university: { name: "asc" } }, { degree: "asc" }, { name: "asc" }],
    include: { university: { select: { name: true } } },
  });

  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet("prices", { views: [{ state: "frozen", ySplit: 2, rightToLeft: true }] });
  sheet.columns = COLUMNS.map((c) => ({ key: c.key, width: c.width }));
  sheet.addRow(COLUMNS.map((c) => c.key));
  sheet.addRow(COLUMNS.map((c) => c.label));
  for (const p of programs) {
    sheet.addRow({
      id: p.id,
      university: p.university.name,
      name: p.name,
      nameEn: p.nameEn ?? "",
      degree: PROGRAM_DEGREES[p.degree as ProgramDegree]?.fa ?? p.degree,
      language: PROGRAM_LANGUAGES[p.language as ProgramLanguage]?.fa ?? p.language,
      durationYears: p.durationYears,
      tuition: p.tuition,
      cashTotal: p.cashTotal,
      deposit: p.deposit,
      prepFee: p.prepFee,
      scholarshipPrice: p.scholarshipPrice,
    });
  }
  sheet.getRow(1).font = { color: { argb: "FF888888" }, size: 9 };
  sheet.getRow(2).font = { bold: true };
  // Only the price columns are meant to be edited.
  for (const key of PRICE_KEYS) {
    sheet.getColumn(key).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF6DD" } };
  }

  const buffer = await book.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": XLSX_MIME,
      "Content-Disposition": `attachment; filename="pasha-prices-${new Date().toISOString().slice(0, 10)}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}

/** Reads a cell as a whole, non-negative dollar amount. Empty → null; anything else that isn't a number → undefined. */
function amount(value: ExcelJS.CellValue): number | null | undefined {
  let v: unknown = value;
  if (v && typeof v === "object" && "result" in v) v = (v as { result: unknown }).result;
  if (v && typeof v === "object" && "richText" in v) v = (v as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join("");
  if (v === null || v === undefined) return null;
  if (typeof v === "string") {
    const s = v
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[\s,٬$]/g, "");
    if (s === "" || s === "-" || s === "—") return null;
    v = Number(s);
  }
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 10_000_000 ? v : undefined;
}

/**
 * Applies an edited price sheet. Rows are matched by id and only the price columns are read, so a
 * renamed or re-sorted sheet still works. Nothing is saved unless every row is valid.
 */
export async function POST(req: Request) {
  const user = await apiUser("ADMIN");
  if (!user) return unauthorized();

  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("فایل اکسل را انتخاب کنید");
  if (file.size > MAX_FILE_BYTES) return fail("حجم فایل حداکثر ۵ مگابایت است");

  const book = new ExcelJS.Workbook();
  try {
    await book.xlsx.load(await file.arrayBuffer());
  } catch {
    return fail("فایل خوانده نشد؛ فقط فایل ‎.xlsx‎ دانلودشده از همین صفحه را بارگذاری کنید");
  }
  const sheet = book.worksheets[0];
  if (!sheet) return fail("فایل اکسل برگه‌ای ندارد");

  const columnOf = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, col) => columnOf.set(String(cell.value ?? "").trim(), col));
  if (!columnOf.has("id") || !columnOf.has("tuition")) {
    return fail("ردیف اول فایل باید ستون‌های id و tuition را داشته باشد؛ فایل دانلودشده از همین صفحه را ویرایش کنید");
  }

  const rows: { line: number; id: string; prices: Partial<Record<PriceKey, number | null>> }[] = [];
  const errors: string[] = [];
  sheet.eachRow((row, line) => {
    const id = String(row.getCell(columnOf.get("id")!).value ?? "").trim();
    if (line === 1 || !/^c[a-z0-9]{20,}$/.test(id)) return; // header rows and blank lines
    const prices: Partial<Record<PriceKey, number | null>> = {};
    for (const key of PRICE_KEYS) {
      const col = columnOf.get(key);
      if (!col) continue;
      const value = amount(row.getCell(col).value);
      if (value === undefined || (key === "tuition" && value === null)) {
        errors.push(`ردیف ${line}، ستون ${key}: عدد صحیح و غیرمنفی وارد کنید`);
      } else {
        prices[key] = value;
      }
    }
    rows.push({ line, id, prices });
  });
  if (errors.length) return fail(`${errors.slice(0, 5).join(" | ")}${errors.length > 5 ? ` (و ${errors.length - 5} خطای دیگر)` : ""}`);
  if (rows.length === 0) return fail("هیچ ردیف رشته‌ای در فایل پیدا نشد");

  const current = new Map(
    (
      await db.program.findMany({
        where: { id: { in: rows.map((r) => r.id) } },
        select: { id: true, tuition: true, cashTotal: true, deposit: true, prepFee: true, scholarshipPrice: true },
      })
    ).map((p) => [p.id, p]),
  );

  let unknown = 0;
  const changes: { id: string; data: Prisma.ProgramUncheckedUpdateInput }[] = [];
  for (const row of rows) {
    const before = current.get(row.id);
    if (!before) {
      unknown++;
      continue;
    }
    // tuition is never null here: the row validation above rejects an empty tuition cell.
    const data: Prisma.ProgramUncheckedUpdateInput = Object.fromEntries(
      Object.entries(row.prices).filter(([k, v]) => before[k as PriceKey] !== v),
    );
    if (Object.keys(data).length) changes.push({ id: row.id, data });
  }

  // A price set by the admin is real data, so the row loses its sample flag (same as the edit form).
  for (let i = 0; i < changes.length; i += 50) {
    await db.$transaction(
      changes.slice(i, i + 50).map((c) => db.program.update({ where: { id: c.id }, data: { ...c.data, sample: false } })),
    );
  }
  if (changes.length) {
    revalidateSite();
    revalidatePath("/admin/programs");
  }
  return ok({ updated: changes.length, unchanged: rows.length - unknown - changes.length, unknown });
}
