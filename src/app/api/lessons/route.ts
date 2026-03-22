import { NextRequest, NextResponse } from "next/server";
import { fetchLessons, getCurrentViewerId } from "@/lib/server/repository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const trackId = request.nextUrl.searchParams.get("trackId") ?? undefined;
  const viewerId = await getCurrentViewerId().catch(() => null);
  const lessons = await fetchLessons(trackId, viewerId);

  return NextResponse.json(
    { lessons, trackId: trackId ?? null },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}