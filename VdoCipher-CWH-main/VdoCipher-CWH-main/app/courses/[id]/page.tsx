import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CoursePlayer } from "@/components/course-player";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function CourseDetailPage({
  params,
}: PageProps<"/courses/[id]">) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: { videos: { orderBy: { order: "asc" } } },
  });

  if (!course) {
    notFound();
  }

  // Access control: must have purchased this course.
  const purchase = await prisma.purchase.findUnique({
    where: { userId_courseId: { userId: user.sub, courseId: course.id } },
  });
  if (!purchase) {
    // Not purchased — send them back to the catalogue to buy it.
    redirect("/courses");
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12">
      <Link
        href="/courses"
        className="text-sm text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        ← All courses
      </Link>

      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        {course.title}
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {course.description}
      </p>

      <div className="mt-8">
        <CoursePlayer
          videos={course.videos.map((v) => ({ id: v.id, title: v.title }))}
        />
      </div>
    </div>
  );
}
