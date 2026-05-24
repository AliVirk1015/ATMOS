import { PrismaClient } from './generated/prisma/client/index.js';
const prisma = new PrismaClient();

async function main() {
  const courses = await prisma.course.findMany({
    select: { id: true, slug: true, title: true }
  });
  console.log("Courses:", courses);

  const concepts = await prisma.concept.findMany({
    select: { id: true, slug: true, courseId: true }
  });
  console.log("Concepts count:", concepts.length);
  if (concepts.length > 0) {
    console.log("Sample concept:", concepts[0]);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
