import { describe, expect, test } from "vitest";
import { getLessonById, getLessonsByTrack, tracks } from "@/lib/data/curriculum";

describe("curriculum dataset", () => {
  test("contains a full starter track", () => {
    const track = tracks[0];
    const lessons = getLessonsByTrack(track.id);

    expect(track.name).toBe("中文手语基础入门");
    expect(lessons.length).toBe(24);
  });

  test("can resolve lessons by id and slug", () => {
    const lesson = getLessonById("lesson-01");

    expect(lesson?.title).toBe("你好");
    expect(getLessonById(lesson?.slug ?? "")?.id).toBe("lesson-01");
  });
});