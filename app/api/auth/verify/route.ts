import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const rawToken = request.nextUrl.searchParams.get("token");

  if (!rawToken) {
    return NextResponse.redirect(
      new URL("/login?error=missing-token", request.url)
    );
  }

  const hashedToken = createHash("sha256")
    .update(rawToken)
    .digest("hex");

  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
    include: { user: true },
  });

  if (!verificationToken || verificationToken.expiresAt < new Date()) {
    return NextResponse.redirect(
      new URL("/login?error=invalid-token", request.url)
    );
  }

  if (verificationToken.user.status !== "BLOCKED") {
    await prisma.user.update({
      where: { id: verificationToken.userId },
      data: { status: "ACTIVE" },
    });
  }

  await prisma.verificationToken.delete({
    where: { id: verificationToken.id },
  });

  return NextResponse.redirect(
    new URL("/login?verified=true", request.url)
  );
}
