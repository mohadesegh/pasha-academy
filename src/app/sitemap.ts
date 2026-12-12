import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { safeRead } from "@/lib/universities";
import { SERVICES } from "@/data/content";
import { MAJORS } from "@/data/majors";
import { GUIDES } from "@/data/guides";
import { localizedPath, siteUrl } from "@/lib/utils";

// Regenerated at most hourly (and immediately after admin edits).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const localize = (path: string, lastModified?: Date, multilingual = false): MetadataRoute.Sitemap => {
    const fa = localizedPath(path, "fa");
    if (!multilingual) return [{ url: siteUrl(fa), lastModified }];
    const en = localizedPath(path, "en");
    const alternates = { languages: { "fa-IR": siteUrl(fa), en: siteUrl(en), "x-default": siteUrl(fa) } };
    return [
      { url: siteUrl(fa), lastModified, alternates },
      { url: siteUrl(en), lastModified, alternates },
    ];
  };

  const staticPages = ["/universities", "/majors", "/services", "/dormitory", "/agents", "/about", "/contact", "/guides"]
    .flatMap((path) => localize(path));
  staticPages.push(...localize("/", undefined, true), ...localize("/programs", undefined, true), ...localize("/scholarships", undefined, true));

  const services = SERVICES.flatMap((s) => localize(`/services/${s.slug}`));

  const universities = await safeRead(
    () => db.university.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    [],
  );

  const majors = MAJORS.flatMap((m) => localize(`/majors/${m.slug}`));
  const guides = GUIDES.flatMap((guide) => localize(`/guides/${guide.slug}`));

  return [
    ...staticPages,
    ...services,
    ...majors,
    ...guides,
    ...universities.flatMap((u) => localize(`/universities/${u.slug}`, u.updatedAt)),
  ];
}
