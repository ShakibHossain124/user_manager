import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const actionSchema = z
  .object({
    action: z.enum(["BLOCK", "UNBLOCK", "DELETE", "DELETE_UNVERIFIED"]),
    userIds: z.array(z.string().uuid()).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.action !== "DELETE_UNVERIFIED" &&
      (!data.userIds || data.userIds.length === 0)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Select at least one user.",
        path: ["userIds"],
      });
    }
  });

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = actionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { action } = result.data;
    const userIds = [...new Set(result.data.userIds ?? [])];

    let affectedCount = 0;
    let currentUserAffected = false;

    // Important: blocking a user must also invalidate their existing sessions.
    if (action === "BLOCK") {
      const operation = await prisma.$transaction(async (tx) => {
        const update = await tx.user.updateMany({
          where: { id: { in: userIds } },
          data: { status: "BLOCKED" },
        });

        await tx.session.deleteMany({
          where: { userId: { in: userIds } },
        });

        return update;
      });

      affectedCount = operation.count;
      currentUserAffected = userIds.includes(currentUser.id);
    }

    if (action === "UNBLOCK") {
      const operation = await prisma.user.updateMany({
        where: {
          id: { in: userIds },
          status: "BLOCKED",
        },
        data: { status: "ACTIVE" },
      });

      affectedCount = operation.count;
    }

    if (action === "DELETE") {
      const operation = await prisma.user.deleteMany({
        where: { id: { in: userIds } },
      });

      affectedCount = operation.count;
      currentUserAffected = userIds.includes(currentUser.id);
    }

    if (action === "DELETE_UNVERIFIED") {
      const operation = await prisma.user.deleteMany({
        where: { status: "UNVERIFIED" },
      });

      affectedCount = operation.count;
      currentUserAffected = currentUser.status === "UNVERIFIED";
    }

    // Nota bene: if the current user is affected, clear their browser session too.
    const response = NextResponse.json({
      message: `${affectedCount} user(s) affected successfully.`,
      affectedCount,
      currentUserAffected,
    });

    if (currentUserAffected) {
      response.cookies.set("session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
    }

    return response;
  } catch (error) {
    console.error("User action failed:", error);

    return NextResponse.json(
      { message: "Unable to complete the requested action." },
      { status: 500 }
    );
  }
}