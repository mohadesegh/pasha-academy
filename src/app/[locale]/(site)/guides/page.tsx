import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { GUIDES } from "@/data/guides";

export const metadata: Metadata = {
  title: "راهنمای تحصیل و زندگی دانشجویی در ترکیه",
  description: "راهنماهای کاربردی و به‌روز درباره پذیرش دانشگاه، مدارک، شهریه، بورسیه و خوابگاه دانشجویی در ترکیه.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return <>
    <PageHero title="راهنمای تحصیل در ترکیه" lead="پاسخ روشن و مرحله‌به‌مرحله برای تصمیم‌هایی که قبل از پذیرش و سفر باید بگیرید." crumbs={[{ name: "راهنماها", href: "/guides" }]} />
    <section className="py-20">
      <div className="container-x grid gap-5 md:grid-cols-2">
        {GUIDES.map((guide) => <article key={guide.slug} className="card flex flex-col p-7">
          <BookOpen className="h-7 w-7 text-gold-500" />
          <p className="mt-5 text-xs font-bold text-muted">زمان مطالعه {guide.readingTime}</p>
          <h2 className="mt-2 text-xl font-black leading-8 text-navy-950"><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2>
          <p className="mt-3 flex-1 leading-8 text-muted">{guide.description}</p>
          <Link href={`/guides/${guide.slug}`} className="mt-6 inline-flex items-center gap-2 font-bold text-gold-600">مطالعه راهنما <ArrowLeft className="h-4 w-4" /></Link>
        </article>)}
      </div>
    </section>
    <JsonLd data={breadcrumbLd([{ name: "خانه", path: "/" }, { name: "راهنماها", path: "/guides" }])} />
  </>;
}
