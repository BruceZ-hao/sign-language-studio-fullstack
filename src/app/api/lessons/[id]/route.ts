import { NextResponse } from "next/server";
import { fetchGestureClip, fetchLesson } from "@/lib/server/repository";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const lesson = await fetchLesson(id);
  if (!lesson) {
    return NextResponse.json({ message: "Lesson not found" }, { status: 404 });
  }

  const clip = await fetchGestureClip(lesson.id);
  return NextResponse.json({ lesson, clip });
}
