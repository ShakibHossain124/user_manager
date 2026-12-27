import { cookies } from "next/headers";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  const hashedToken = createHash("sha256")
    .update(token)
    .digest("hex");

  const session = await prisma.session.findUnique({
    where: { token: hashedToken },
    include: { user: true },
  });

  if (!session) {
    return null;
  }

  // Important: expired sessions must never authenticate a user.
  if (session.expiresAt <= new Date()) {
    await prisma.session.delete({
      where: { id: session.id },
    });

    return null;
  }

  // Note: deleted users have their sessions removed through the database relation.
  if (session.user.status === "BLOCKED") {
    return null;
  }

  return session.user;
}
