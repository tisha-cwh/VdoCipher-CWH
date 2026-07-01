import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/courses/[id]/purchase">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id: courseId } = await params;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  // Mock purchase: no real payment. Create the enrolment if it doesn't
  // already exist (idempotent thanks to the @@unique([userId, courseId])).
  await prisma.purchase.upsert({
    where: { userId_courseId: { userId: user.sub, courseId } },
    update: {},
    create: { userId: user.sub, courseId, status: "paid" },
  });

  return NextResponse.json({ ok: true });
}
