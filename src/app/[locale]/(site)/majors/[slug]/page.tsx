import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/motion";
import { FaqList } from "@/components/home/faq";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/seo/json-ld";
import { MAJORS } from "@/data/majors";
import { PROGRAM_LANGUAGES, type ProgramLanguage } from "@/lib/constants";
import { majorPrograms } from "@/lib/programs";
import { formatNumber, toFa } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return MAJORS.map(({ slug }) => ({ slug }));
}

/** Everything the page and its metadata say about a field, derived from the live program list. */
async function load(slug: string) {
  const major = MAJORS.find((m) => m.slug === slug);
  if (!major) return null;
  const programs = await majorPrograms(major.names);
  const universities = [...new Map(programs.map((p) => [p.university.slug, p.university])).values()];
  const prices = programs.map((p) => p.tuition);
  const languages = [...new Set(programs.map((p) => p.language))];
  return { major, programs, universities, min: Math.min(...prices), max: Math.max(...prices), languages };
}

const usd = (n: number) => `${formatNumber(n)} دلار`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return { title: "رشته یافت نشد" };
  const { major, universities, programs, min, max } = data;
  const title = `تحصیل ${major.name} در ترکیه — دانشگاه‌ها و شهریه`;
  const description = programs.length
    ? `رشته ${major.name} در ${toFa(universities.length)} دانشگاه خصوصی ترکیه با شهریه سالانه ${usd(min)} تا ${usd(max)}. مقایسه دانشگاه‌ها، زبان تدریس، مدت تحصیل و شرایط پذیرش.`
    : `اطلاعات تحصیل رشته ${major.name} در دانشگاه‌های خصوصی ترکیه: دانشگاه‌ها، شهریه و شرایط پذیرش.`;
  const path = `/majors/${major.slug}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function MajorPage({ params }: Props) {
  const data = await load((await params).slug);
  if (!data) notFound();
  const { major, programs, universities, min, max, languages } = data;
  const path = `/majors/${major.slug}`;
  const languageNames = languages.map((l) => PROGRAM_LANGUAGES[l as ProgramLanguage]?.fa ?? l).join(" و ");
  const years = [...new Set(programs.map((p) => p.durationYears))].sort((a, b) => a - b);
  const hasEstimates = programs.some((p) => p.sample);

  const faq = programs.length
    ? [
        {
          q: `شهریه رشته ${major.name} در ترکیه چقدر است؟`,
          a: `در دانشگاه‌های خصوصی این فهرست، شهریه سالانه رشته ${major.name} برای دانشجویان بین‌المللی از ${usd(min)} تا ${usd(max)} است. مبلغ دقیق به دانشگاه، زبان تدریس و بورسیه بستگی دارد.`,
        },
        {
          q: `کدام دانشگاه‌های ترکیه رشته ${major.name} دارند؟`,
          a: `${universities.map((u) => u.name).join("، ")}.`,
        },
        {
          q: `رشته ${major.name} در ترکیه به چه زبانی تدریس می‌شود؟`,
          a: `در دانشگاه‌های این فهرست رشته ${major.name} به زبان ${languageNames} ارائه می‌شود. زبان هر دانشگاه در جدول بالا آمده است.`,
        },
        {
          q: `مدت تحصیل رشته ${major.name} چند سال است؟`,
          a: `مدت تحصیل ${years.map((y) => toFa(y)).join(" یا ")} سال است؛ در صورت نیاز به دوره زبان، یک سال آمادگی زبان به آن اضافه می‌شود.`,
        },
      ]
    : [];

  return (
    <>
      <PageHero
        title={`تحصیل ${major.name} در ترکیه`}
        lead={
          programs.length
            ? `${toFa(universities.length)} دانشگاه خصوصی ترکیه رشته ${major.name} را ارائه می‌کنند؛ شهریه سالانه از ${usd(min)} تا ${usd(max)}.`
            : `اطلاعات رشته ${major.name} به‌زودی تکمیل می‌شود.`
        }
        crumbs={[{ name: "رشته‌های پرطرفدار", href: "/majors" }, { name: major.name, href: path }]}
      />

      <section className="py-20">
        <div className="container-x space-y-14">
          {programs.length > 0 && (
            <Reveal>
              <h2 className="text-2xl font-black text-navy-950">دانشگاه‌ها و شهریه رشته {major.name}</h2>
              <p className="mt-3 max-w-3xl leading-8 text-muted">
                فهرست زیر دانشگاه‌هایی را نشان می‌دهد که رشته {major.name} را برای دانشجویان بین‌المللی ارائه می‌کنند، به ترتیب شهریه سالانه.
              </p>
              <div className="card mt-6 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="bg-sand-100 text-right text-xs text-muted">
                      <tr>
                        <th scope="col" className="px-5 py-3 font-bold">دانشگاه</th>
                        <th scope="col" className="px-5 py-3 font-bold">شهر</th>
                        <th scope="col" className="px-5 py-3 font-bold">زبان تدریس</th>
                        <th scope="col" className="px-5 py-3 font-bold">مدت تحصیل</th>
                        <th scope="col" className="px-5 py-3 font-bold">شهریه سالانه</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {programs.map((p) => (
                        <tr key={p.id}>
                          <td className="px-5 py-4">
                            <Link href={`/universities/${p.university.slug}`} className="font-extrabold text-navy-950 hover:text-crimson-500">{p.university.name}</Link>
                          </td>
                          <td className="px-5 py-4 text-navy-800">{p.university.city}</td>
                          <td className="px-5 py-4 text-navy-800">{PROGRAM_LANGUAGES[p.language as ProgramLanguage]?.fa ?? p.language}</td>
                          <td className="px-5 py-4 text-navy-800">{toFa(p.durationYears)} سال</td>
                          <td className="px-5 py-4 font-black text-navy-950">
                            {usd(p.tuition)}
                            {p.sample && <span className="mr-1.5 text-[10px] font-bold text-gold-600">تخمینی</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-4 text-xs leading-6 text-muted">
                شهریه‌ها قیمت اعلامی دانشگاه برای دانشجویان بین‌المللی است و ممکن است تغییر کند.
                {hasEstimates && " ردیف‌های دارای برچسب «تخمینی» قیمت رسمی منتشرشده ندارند."}
              </p>
            </Reveal>
          )}

          <Reveal className="prose-fa max-w-3xl">
            <h2>شرایط پذیرش رشته {major.name} در ترکیه</h2>
            <p>
              پذیرش دانشگاه‌های خصوصی ترکیه برای دانشجویان بین‌المللی بر اساس سوابق تحصیلی انجام می‌شود. شرایط دقیق، مدارک لازم و ظرفیت هر
              دانشگاه برای رشته {major.name} متفاوت است؛ مشاوران پاشا آکادمی شرایط شما را رایگان بررسی می‌کنند.
            </p>
            <p>
              پاشا آکادمی مراحل انتخاب دانشگاه، ثبت‌نام، بورسیه، خوابگاه و اقامت دانشجویی را همراه شما پیش می‌برد.
            </p>
          </Reveal>

          <Reveal className="flex flex-wrap gap-3">
            <Link href={`/programs?q=${encodeURIComponent(major.names[0])}`} className="btn-primary">
              <GraduationCap className="h-4 w-4" />
              همه مقاطع {major.name}
            </Link>
            <Link href="/contact" className="btn-outline">
              مشاوره رایگان
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Reveal>

          {faq.length > 0 && (
            <div>
              <h2 className="mb-6 text-2xl font-black text-navy-950">پرسش‌های پرتکرار درباره تحصیل {major.name} در ترکیه</h2>
              <FaqList items={faq} />
            </div>
          )}

          <nav aria-label="سایر رشته‌ها">
            <h2 className="text-xl font-extrabold text-navy-950">سایر رشته‌های پرطرفدار</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {MAJORS.filter((m) => m.slug !== major.slug).map((m) => (
                <li key={m.slug}>
                  <Link href={`/majors/${m.slug}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-gold-400">
                    تحصیل {m.name} در ترکیه
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <JsonLd data={[breadcrumbLd([{ name: "رشته‌های پرطرفدار", path: "/majors" }, { name: major.name, path }]), ...(faq.length ? [faqLd(faq)] : [])]} />
    </>
  );
}
