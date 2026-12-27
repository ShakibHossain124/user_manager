
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const actionSchema = z
  .object({
    action: z.enum([
      "BLOCK",
      "UNBLOCK",
      "DELETE",
      "DELETE_UNVERIFIED",
    ]),
    ids: z.array(z.string().min(1)).optional(),
  })
  .refine(
    (data) =>
      data.action === "DELETE_UNVERIFIED" ||
      (data.ids !== undefined && data.ids.length > 0),
    {
      message: "Select at least one user.",
      path: ["ids"],
    }
  );

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        lastLoginAt: true,
        status: true,
        createdAt: true,
      },
      orderBy: [
        {
          lastLoginAt: {
            sort: "desc",
            nulls: "last",
          },
        },
        {
          createdAt: "desc",
        },
      ],
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Fetching users failed:", error);

    return NextResponse.json(
      { message: "Unable to fetch users." },
      { status: 500 }
    );
  }
}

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

    const { action, ids = [] } = result.data;

    switch (action) {
      case "BLOCK": {
        const result = await prisma.user.updateMany({
          where: { id: { in: ids } },
          data: { status: "BLOCKED" },
        });

        return NextResponse.json({
          message: `${result.count} user(s) blocked.`,
          count: result.count,
        });
      }

      case "UNBLOCK": {
        const result = await prisma.user.updateMany({
          where: {
            id: { in: ids },
            status: "BLOCKED",
          },
          data: { status: "ACTIVE" },
        });

        return NextResponse.json({
          message: `${result.count} user(s) unblocked.`,
          count: result.count,
        });
      }

      case "DELETE": {
        const result = await prisma.user.deleteMany({
          where: { id: { in: ids } },
        });

        return NextResponse.json({
          message: `${result.count} user(s) deleted.`,
          count: result.count,
        });
      }

      case "DELETE_UNVERIFIED": {
        const result = await prisma.user.deleteMany({
          where: { status: "UNVERIFIED" },
        });

        return NextResponse.json({
          message: `${result.count} unverified user(s) deleted.`,
          count: result.count,
        });
      }
    }
  } catch (error) {
    console.error("User action failed:", error);

    return NextResponse.json(
      { message: "Unable to complete the requested action." },
      { status: 500 }
    );
  }
}
