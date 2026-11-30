import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { searchSuggestionService } from "@/lib/server/services/search-suggestion-data";
import { publicSearchSuggestionService } from "@/lib/server/services/public-search-suggestions";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q");

  try {
    const service = process.env.MONGODB_URI ? publicSearchSuggestionService : searchSuggestionService;
    const suggestions = await service.suggest(query);
    return NextResponse.json(
      { suggestions },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Search query must contain 1–100 characters." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { error: "Search suggestions are temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
