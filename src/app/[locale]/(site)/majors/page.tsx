import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/motion";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { MAJORS } from "@/data/majors";

export const metadata: Metadata = {
  title: "رشته‌های پرطرفدار تحصیل در ترکیه — شهریه و دانشگاه‌ها",
  description:
    "راهنمای تحصیل در رشته‌های پرطرفدار دانشگاه‌های خصوصی ترکیه: پزشکی، دندانپزشکی، داروسازی، مهندسی، معماری، روانشناسی و حقوق؛ همراه با دانشگاه‌ها و شهریه هر رشته.",
  alternates: { canonical: "/majors" },
  openGraph: { url: "/majors" },
};

export default function MajorsPage() {
  return (
    <>
      <PageHero
        title="رشته‌های پرطرفدار تحصیل در ترکیه"
        lead="برای هر رشته، دانشگاه‌های ارائه‌دهنده، زبان تدریس و شهریه سالانه را یکجا ببینید."
        crumbs={[{ name: "رشته‌های پرطرفدار", href: "/majors" }]}
      />
      <section className="py-20">
        <div className="container-x">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MAJORS.map((m, i) => (
              <Reveal as="li" key={m.slug} delay={Math.min(i, 8) * 0.03}>
                <Link href={`/majors/${m.slug}`} className="card group flex items-center justify-between gap-4 p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <span className="text-lg font-black text-navy-950">تحصیل {m.name} در ترکیه</span>
                  <ArrowLeft className="h-5 w-5 shrink-0 text-gold-500 transition group-hover:-translate-x-1" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "رشته‌های پرطرفدار", path: "/majors" }])} />
    </>
  );
}
