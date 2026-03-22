import { NextResponse } from "next/server";
import { practiceScoresSchema } from "@/lib/server/api-schemas";
import { savePracticeResult } from "@/lib/server/repository";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const payload = await request.json();
  const parsed = practiceScoresSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { id } = await context.params;
  const result = await savePracticeResult({
    sessionId: id,
    lessonId: parsed.data.lessonId,
    trackId: parsed.data.trackId,
    scores: parsed.data
  });

  return NextResponse.json(result);
}
