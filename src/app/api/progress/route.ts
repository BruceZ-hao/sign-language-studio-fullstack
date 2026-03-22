import { NextResponse } from "next/server";
import { fetchProgressSummary, getCurrentViewerId } from "@/lib/server/repository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const viewerId = await getCurrentViewerId().catch(() => null);
  const progress = await fetchProgressSummary(viewerId);

  return NextResponse.json(progress, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}