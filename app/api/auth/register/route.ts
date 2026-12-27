import { NextResponse } from "next/server";
import { after } from "next/server";
import { hash } from "bcryptjs";
import { createHash } from "crypto";
import { Resend } from "resend";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getUniqIdValue } from "@/lib/utils";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, password } = result.data;
    const email = result.data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await hash(password, 12);

    const rawToken = getUniqIdValue();

    const hashedToken = createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        verificationToken: {
          create: {
            token: hashedToken,
            expiresAt,
          },
        },
      },
    });

    after(async () => {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);

        const verificationUrl =
          `${process.env.APP_URL}/api/auth/verify?token=${rawToken}`;

        const { error } = await resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: email,
          subject: "Verify your UserManager account",
          html: `
            <h2>Welcome to UserManager, ${name}!</h2>
            <p>Click the link below to verify your email address.</p>
            <a href="${verificationUrl}">Verify Email</a>
            <p>This link expires in 24 hours.</p>
          `,
        });

        if (error) {
          console.error("Verification email failed:", error);
        }
      } catch (error) {
        console.error("Email sending failed:", error);
      }
    });

    return NextResponse.json(
      { message: "Registration successful. Please check your email to verify your account." },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
