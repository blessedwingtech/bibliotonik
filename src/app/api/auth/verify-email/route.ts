import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!token || !email) {
    return NextResponse.redirect(
      `${appUrl}/connexion?error=invalid_verification_link`,
    );
  }

  const record = await prisma.verificationToken.findFirst({
    where: {
      identifier: email.toLowerCase(),
      token,
    },
  });

  if (!record || record.expires < new Date()) {
    return NextResponse.redirect(
      `${appUrl}/connexion?error=expired_verification_token`,
    );
  }

  // Update user verified status
  await prisma.user.update({
    where: { email: email.toLowerCase() },
    data: { emailVerified: new Date() },
  });

  // Delete used token
  await prisma.verificationToken.delete({
    where: { token },
  });

  return NextResponse.redirect(`${appUrl}/connexion?verified=1`);
}
