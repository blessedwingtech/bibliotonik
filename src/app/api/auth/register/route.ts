import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { mailService } from "@/lib/services/mail/mailService";
import { rateLimiter } from "@/lib/services/rate-limit/rateLimiter";
import crypto from "crypto";
import { z } from "zod";

const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Le nom doit comporter au moins 2 caractères")
    .max(100),
  email: z.string().email("Adresse email invalide").toLowerCase(),
  password: z
    .string()
    .min(8, "Le mot de passe doit comporter au moins 8 caractères")
    .regex(
      /[A-Z]/,
      "Le mot de passe doit contenir au moins une lettre majuscule",
    )
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre"),
  institution: z.string().max(150).optional(),
  discipline: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";

    // Rate limiting: 5 registrations per hour per IP (EF-05)
    const rateCheck = rateLimiter.check(`register:${ip}`, 5, 3600 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "Trop de tentatives d'inscription. Veuillez réessayer plus tard.",
        },
        { status: 429 },
      );
    }

    const body = await req.json();
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 },
      );
    }

    const { name, email, password, institution, discipline } = result.data;

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cette adresse email." },
        { status: 409 },
      );
    }

    // Hash password with Argon2id
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        hashedPassword,
        institution,
        discipline,
        role: "AUTHOR",
      },
    });

    // Create verification token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    });

    // Send verification email
    await mailService.sendVerificationEmail(email, token, name);

    // Record audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "USER_REGISTERED",
        entityType: "USER",
        entityId: user.id,
        ipAddress: ip,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Compte créé avec succès. Un email de confirmation vous a été envoyé.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[Register API Error]:", error);
    return NextResponse.json(
      { error: "Une erreur interne est survenue lors de l'inscription." },
      { status: 500 },
    );
  }
}
