import Link from "next/link";
import { redirect } from "next/navigation";
import { BuyButton } from "@/components/buy-button";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function CoursesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // All courses, plus the set of course ids this user has purchased.
  const [courses, purchases] = await Promise.all([
    prisma.course.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { videos: true } } },
    }),
    prisma.purchase.findMany({
      where: { userId: user.sub },
      select: { courseId: true },
    }),
  ]);
  const purchasedIds = new Set(purchases.map((p) => p.courseId));

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        Courses
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Buy a course to unlock its videos.
      </p>

      {courses.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500 dark:text-zinc-400">
          No courses available yet.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {courses.map((course) => {
            const owned = purchasedIds.has(course.id);
            return (
              <li
                key={course.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/[.08] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/[.145] dark:bg-zinc-950"
              >
                <div>
                  <h2 className="text-lg font-medium text-zinc-950 dark:text-zinc-50">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {course.description}
                  </p>
                  <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
                    {course._count.videos} video
                    {course._count.videos === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="shrink-0">
                  {owned ? (
                    <Link
                      href={`/courses/${course.id}`}
                      className="flex h-10 items-center justify-center rounded-full border border-black/[.08] px-5 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
                    >
                      View course
                    </Link>
                  ) : (
                    <BuyButton courseId={course.id} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
