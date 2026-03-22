import { expect, test } from "@playwright/test";

const practicePayload = {
  lessonId: "lesson-01",
  trackId: "track-csl-foundation",
  overallScore: 92,
  handShapeScore: 94,
  trajectoryScore: 90,
  orientationScore: 91,
  timingScore: 93,
  passed: true,
  feedbackTags: ["动作稳定", "结束停顿明确"],
  statusFlags: ["ready"] as const
};

test.setTimeout(240000);

test("visitor can browse the core flow without unlocking saved progress", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /真正把手语练起来/ })).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("link", { name: "开始学习" }).first()).toBeVisible();

  await page.goto("/lessons?trackId=track-csl-foundation", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /从基础课程里稳稳起步/ })).toBeVisible({ timeout: 30000 });

  await page.goto("/lessons/lesson-01", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("课程详情")).toBeVisible({ timeout: 30000 });

  await page.goto("/practice/lesson-01", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /练习模式/ })).toBeVisible({ timeout: 30000 });

  const api = page.context().request;
  const sessionResponse = await api.post("/api/practice-sessions", {
    data: {
      lessonId: practicePayload.lessonId,
      trackId: practicePayload.trackId,
      deviceLabel: "playwright-guest"
    }
  });
  expect(sessionResponse.ok()).toBeTruthy();

  const session = (await sessionResponse.json()) as { id: string };
  const resultResponse = await api.post(`/api/practice-sessions/${session.id}/result`, {
    data: practicePayload
  });
  const result = (await resultResponse.json()) as { savedProgress?: boolean; recommendedLesson?: { title: string } };

  expect(resultResponse.ok()).toBeTruthy();
  expect(result.savedProgress).toBe(false);
  expect(result.recommendedLesson).toBeUndefined();

  const progressResponse = await api.get("/api/progress");
  const progress = (await progressResponse.json()) as {
    completedLessons: number;
    recommendedLesson?: { title: string };
  };

  expect(progressResponse.ok()).toBeTruthy();
  expect(progress.completedLessons).toBe(4);
  expect(progress.recommendedLesson?.title).toBe("请");
});

test("signed-in learner sees progress and next lesson recommendation after practice", async ({ page }) => {
  await page.goto("/signin", { waitUntil: "domcontentloaded" });
  await page.getByLabel("邮箱地址").fill("playwright@example.com");

  await Promise.all([
    page.waitForURL(/\/progress/, { timeout: 90000 }),
    page.getByRole("button", { name: /演示登录|发送登录链接/ }).click()
  ]);

  await expect(page.getByText("当前已登录").first()).toBeVisible({ timeout: 30000 });

  const api = page.context().request;
  const sessionResponse = await api.post("/api/practice-sessions", {
    data: {
      lessonId: practicePayload.lessonId,
      trackId: practicePayload.trackId,
      deviceLabel: "playwright-signed-in"
    }
  });
  expect(sessionResponse.ok()).toBeTruthy();

  const session = (await sessionResponse.json()) as { id: string };
  const resultResponse = await api.post(`/api/practice-sessions/${session.id}/result`, {
    data: practicePayload
  });
  const result = (await resultResponse.json()) as { savedProgress?: boolean; recommendedLesson?: { title: string } };

  expect(resultResponse.ok()).toBeTruthy();
  expect(result.savedProgress).toBe(true);
  expect(result.recommendedLesson?.title).toBe("谢谢");

  await page.goto("/progress", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("1 / 24", { exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.getByText("你好").first()).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("heading", { name: "谢谢" })).toBeVisible({ timeout: 30000 });

  const lessonsResponse = await api.get("/api/lessons");
  const lessonsData = (await lessonsResponse.json()) as {
    lessons: Array<{ id: string; progress?: { completionRate: number } | null }>;
  };
  const savedLesson = lessonsData.lessons.find((lesson) => lesson.id === "lesson-01");

  expect(lessonsResponse.ok()).toBeTruthy();
  expect(savedLesson?.progress?.completionRate).toBe(1);
});