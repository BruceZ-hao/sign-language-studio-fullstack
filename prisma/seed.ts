import { Prisma, PrismaClient } from "@prisma/client";
import { gestureClips, lessons, tracks } from "../src/lib/data/curriculum";

const prisma = new PrismaClient();

async function main() {
  for (const track of tracks) {
    await prisma.track.upsert({
      where: { id: track.id },
      update: {
        slug: track.slug,
        name: track.name,
        locale: track.locale,
        description: track.description,
        accentColor: track.accentColor
      },
      create: {
        id: track.id,
        slug: track.slug,
        name: track.name,
        locale: track.locale,
        description: track.description,
        accentColor: track.accentColor
      }
    });
  }

  for (const lesson of lessons) {
    await prisma.lesson.upsert({
      where: { id: lesson.id },
      update: {
        slug: lesson.slug,
        title: lesson.title,
        subtitle: lesson.subtitle,
        summary: lesson.summary,
        category: lesson.category,
        difficulty: lesson.difficulty,
        durationMinutes: lesson.durationMinutes,
        orderIndex: lesson.orderIndex,
        vocabulary: lesson.vocabulary,
        teachingTips: lesson.teachingTips,
        recognitionHints: lesson.recognitionHints,
        trackId: lesson.trackId
      },
      create: {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        subtitle: lesson.subtitle,
        summary: lesson.summary,
        category: lesson.category,
        difficulty: lesson.difficulty,
        durationMinutes: lesson.durationMinutes,
        orderIndex: lesson.orderIndex,
        vocabulary: lesson.vocabulary,
        teachingTips: lesson.teachingTips,
        recognitionHints: lesson.recognitionHints,
        trackId: lesson.trackId
      }
    });
  }

  for (const clip of gestureClips) {
    await prisma.gestureClip.upsert({
      where: { lessonId: clip.lessonId },
      update: {
        assetPath: clip.assetPath,
        previewPath: clip.previewPath,
        template: clip.template as unknown as Prisma.InputJsonValue
      },
      create: {
        id: clip.id,
        lessonId: clip.lessonId,
        assetPath: clip.assetPath,
        previewPath: clip.previewPath,
        template: clip.template as unknown as Prisma.InputJsonValue
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
