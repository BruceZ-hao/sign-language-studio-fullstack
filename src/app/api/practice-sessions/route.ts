import { NextResponse } from "next/server";
import { createPracticeSessionSchema } from "@/lib/server/api-schemas";
import { createPracticeSession } from "@/lib/server/repository";

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = createPracticeSessionSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  const session = await createPracticeSession(parsed.data);
  return NextResponse.json(session, { status: 201 });
}
