import { describe, expect, test } from "vitest";
import { lessons } from "@/lib/data/curriculum";
import { deriveCaptureStatus, scoreGestureAttempt } from "@/lib/practice/scoring";

describe("practice scoring", () => {
  test("gives a high score to a template-perfect attempt", () => {
    const template = lessons[0].recognitionTemplate;
    const result = scoreGestureAttempt(template.frames, template, ["ready"]);

    expect(result.overallScore).toBeGreaterThanOrEqual(90);
    expect(result.passed).toBe(true);
  });

  test("penalizes a strongly shifted trajectory", () => {
    const template = lessons[0].recognitionTemplate;
    const shiftedFrames = template.frames.map((frame) => ({
      ...frame,
      points: {
        ...frame.points,
        rightWrist: frame.points.rightWrist
          ? { ...frame.points.rightWrist, x: frame.points.rightWrist.x + 0.45, y: frame.points.rightWrist.y - 0.18 }
          : undefined,
        rightIndexTip: frame.points.rightIndexTip
          ? { ...frame.points.rightIndexTip, x: frame.points.rightIndexTip.x + 0.45, y: frame.points.rightIndexTip.y - 0.18 }
          : undefined,
        rightThumbTip: frame.points.rightThumbTip
          ? { ...frame.points.rightThumbTip, x: frame.points.rightThumbTip.x + 0.45, y: frame.points.rightThumbTip.y - 0.18 }
          : undefined,
        rightPinkyTip: frame.points.rightPinkyTip
          ? { ...frame.points.rightPinkyTip, x: frame.points.rightPinkyTip.x + 0.45, y: frame.points.rightPinkyTip.y - 0.18 }
          : undefined
      }
    }));
    const result = scoreGestureAttempt(shiftedFrames, template, ["ready"]);

    expect(result.trajectoryScore).toBeLessThan(80);
    expect(result.passed).toBe(false);
  });

  test("surfaces low-light and missing-hand capture status", () => {
    const status = deriveCaptureStatus({
      expectedHands: 2,
      detectedHands: 1,
      hasPose: true,
      brightness: 0.12,
      performanceLag: false,
      demoMode: true
    });

    expect(status).toContain("demo");
    expect(status).toContain("single-hand");
    expect(status).toContain("low-light");
  });
});
