import { beforeEach, describe, expect, test, vi } from "vitest";
import { rm } from "node:fs/promises";
import path from "node:path";

vi.mock("@/auth", () => ({
  auth: vi.fn(async () => null)
}));

vi.mock("@/lib/db", () => ({
  getPrismaClient: vi.fn(() => null)
}));

const { fetchLessons, fetchProgressSummary, savePracticeResult } = await import("@/lib/server/repository");
const demoStorePath = path.join(process.cwd(), ".demo-store.json");

describe("repository progress rules", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await rm(demoStorePath, { force: true });
  });

  test("keeps visitors on preview progress and does not persist practice results", async () => {
    const before = await fetchProgressSummary(null);

    const result = await savePracticeResult({
      sessionId: `guest-session-${Date.now()}`,
      lessonId: "lesson-01",
      trackId: "track-csl-foundation",
      viewerId: null,
      scores: {
        overallScore: 91,
        handShapeScore: 92,
        trajectoryScore: 90,
        orientationScore: 88,
        timingScore: 91,
        passed: true,
        feedbackTags: ["动作稳定", "停顿清晰"],
        statusFlags: ["ready"]
      }
    });

    const after = await fetchProgressSummary(null);
    const lessons = await fetchLessons(undefined, null);

    expect(result.savedProgress).toBe(false);
    expect(result.recommendedLesson).toBeUndefined();
    expect(before.completedLessons).toBe(4);
    expect(after.completedLessons).toBe(4);
    expect(after.recommendedLesson?.title).toBe("请");
    expect(lessons.every((lesson) => lesson.progress === null)).toBe(true);
  });

  test("stores signed-in learner progress and advances the recommendation", async () => {
    const viewerId = `learner-${Date.now()}`;

    const result = await savePracticeResult({
      sessionId: `user-session-${Date.now()}`,
      lessonId: "lesson-01",
      trackId: "track-csl-foundation",
      viewerId,
      scores: {
        overallScore: 94,
        handShapeScore: 95,
        trajectoryScore: 92,
        orientationScore: 93,
        timingScore: 94,
        passed: true,
        feedbackTags: ["动作稳定", "节奏自然"],
        statusFlags: ["ready"]
      }
    });

    const summary = await fetchProgressSummary(viewerId);
    const lessons = await fetchLessons(undefined, viewerId);
    const firstLesson = lessons.find((lesson) => lesson.id === "lesson-01");

    expect(result.savedProgress).toBe(true);
    expect(result.recommendedLesson?.title).toBe("谢谢");
    expect(summary.completedLessons).toBe(1);
    expect(summary.recommendedLesson?.title).toBe("谢谢");
    expect(summary.recentResults[0]?.lessonTitle).toBe("你好");
    expect(firstLesson?.progress?.completionRate).toBe(1);
  });
});