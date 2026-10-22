import { programFilterOptions } from "@/lib/programs";

/** Distinct program names for the search box's suggestions; fetched when the box is first used, not with every page. */
export async function GET() {
  const { names } = await programFilterOptions();
  return Response.json({ names }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
