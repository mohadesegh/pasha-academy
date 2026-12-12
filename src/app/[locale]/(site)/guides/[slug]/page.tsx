import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3 } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { GUIDES, guideBySlug } from "@/data/guides";
import { SITE } from "@/lib/constants";
import { siteUrl } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = guideBySlug((await params).slug);
  if (!guide) return { title: "راهنما پیدا نشد" };
  const path = `/guides/${guide.slug}`;
  return { title: guide.title, description: guide.description, alternates: { canonical: path }, openGraph: { title: guide.title, description: guide.description, type: "article", url: path } };
}

export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).slug);
  if (!guide) notFound();
  const path = `/guides/${guide.slug}`;
  return <>
    <PageHero title={guide.title} lead={guide.description} crumbs={[{ name: "راهنماها", href: "/guides" }, { name: guide.title, href: path }]}>
      <p className="mt-5 flex items-center gap-2 text-sm font-bold text-muted"><Clock3 className="h-4 w-4" /> زمان مطالعه {guide.readingTime}</p>
    </PageHero>
    <article className="py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,760px)_300px] lg:justify-center">
        <div className="card p-6 sm:p-10">
          {guide.sections.map((section) => <section key={section.title} className="prose-fa border-b border-line py-3 last:border-0">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
          </section>)}
          <p className="mt-8 rounded-2xl bg-sand-100 p-5 text-sm leading-7 text-muted">اطلاعات دانشگاه‌ها، شهریه‌ها و مقررات ممکن است تغییر کند. پیش از اقدام یا پرداخت، جزئیات را از منبع رسمی تأیید کنید.</p>
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-28">
          <h2 className="font-black text-navy-950">قدم بعدی</h2>
          <ul className="mt-4 space-y-3">{guide.related.map((item) => <li key={item.href}><Link href={item.href} className="flex items-center justify-between gap-3 rounded-xl bg-sand-100 px-4 py-3 text-sm font-bold text-navy-900">{item.label}<ArrowLeft className="h-4 w-4" /></Link></li>)}</ul>
        </aside>
      </div>
    </article>
    <JsonLd data={[
      { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, inLanguage: "fa-IR", mainEntityOfPage: siteUrl(path), author: { "@type": "Organization", name: SITE.name }, publisher: { "@id": siteUrl("/#organization") } },
      breadcrumbLd([{ name: "خانه", path: "/" }, { name: "راهنماها", path: "/guides" }, { name: guide.title, path }]),
    ]} />
  </>;
}
