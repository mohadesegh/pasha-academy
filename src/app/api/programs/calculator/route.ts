import { calculatorPrograms } from "@/lib/programs";

/**
 * Programs of one university for the home page tuition calculator. Loaded on demand so the home page
 * doesn't ship the whole catalogue; the CDN keeps each university's answer for a few minutes.
 */
export async function GET(req: Request) {
  const university = new URL(req.url).searchParams.get("university") ?? "";
  if (!university || university.length > 80) return Response.json({ programs: [] }, { status: 400 });
  return Response.json(
    { programs: await calculatorPrograms(university) },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } },
  );
}
