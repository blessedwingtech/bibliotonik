import { NextRequest, NextResponse } from "next/server";
import { searchService } from "@/lib/services/search/searchService";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const query = searchParams.get("q") || undefined;
  const type = (searchParams.get("type") as any) || undefined;
  const discipline = searchParams.get("discipline") || undefined;
  const institutionName = searchParams.get("institution") || undefined;
  const year = searchParams.get("year")
    ? parseInt(searchParams.get("year")!, 10)
    : undefined;
  const accessLevel = (searchParams.get("access") as any) || undefined;
  const license = (searchParams.get("license") as any) || undefined;
  const page = searchParams.get("page")
    ? parseInt(searchParams.get("page")!, 10)
    : 1;
  const limit = searchParams.get("limit")
    ? parseInt(searchParams.get("limit")!, 10)
    : 12;
  const sortBy = (searchParams.get("sortBy") as any) || "relevance";

  try {
    const results = await searchService.search({
      query,
      type,
      discipline,
      institutionName,
      year,
      accessLevel,
      license,
      page,
      limit,
      sortBy,
    });

    return NextResponse.json(results);
  } catch (err: any) {
    console.error("[Search API Error]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la recherche.", details: err.message },
      { status: 500 },
    );
  }
}
