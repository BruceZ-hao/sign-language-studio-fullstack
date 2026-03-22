import { z } from "zod";

export const createPracticeSessionSchema = z.object({
  lessonId: z.string().min(1),
  trackId: z.string().min(1),
  deviceLabel: z.string().optional()
});

export const practiceScoresSchema = z.object({
  lessonId: z.string().min(1),
  trackId: z.string().min(1),
  overallScore: z.number().min(0).max(100),
  handShapeScore: z.number().min(0).max(100),
  trajectoryScore: z.number().min(0).max(100),
  orientationScore: z.number().min(0).max(100),
  timingScore: z.number().min(0).max(100),
  passed: z.boolean(),
  feedbackTags: z.array(z.string()),
  statusFlags: z.array(
    z.enum([
      "ready",
      "camera-blocked",
      "no-device",
      "low-light",
      "single-hand",
      "out-of-frame",
      "performance",
      "demo"
    ])
  )
});
