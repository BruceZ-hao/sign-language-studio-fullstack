import { NextResponse } from "next/server";
import { fetchTracks } from "@/lib/server/repository";

export async function GET() {
  const tracks = await fetchTracks();
  return NextResponse.json({ tracks });
}
