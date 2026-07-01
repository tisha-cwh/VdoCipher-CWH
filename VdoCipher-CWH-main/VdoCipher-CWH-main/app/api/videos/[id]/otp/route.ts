import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requestVideoOtp } from "@/lib/vdocipher";

export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/videos/[id]/otp">,
) {
  // 1) Must be logged in
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const user = token ? verifyAuthToken(token) : null;
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 2) Find the video and the course it belongs to
  const { id } = await params;
  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  // 3) The user must have purchased the course that owns this video
  const purchase = await prisma.purchase.findUnique({
    where: { userId_courseId: { userId: user.sub, courseId: video.courseId } },
  });
  if (!purchase) {
    return NextResponse.json(
      { error: "You have not purchased this course" },
      { status: 403 },
    );
  }

  // 4) Ask VdoCipher for a one-time password + watermark
  try {
    const otp = await requestVideoOtp(video.vdoId, {
      email: user.email,
      userId: user.sub,
    });
    return NextResponse.json(otp);
  } catch (error) {
    console.error("VdoCipher OTP error:", error);
    return NextResponse.json(
      { error: "Could not start video playback" },
      { status: 502 },
    );
  }
}
