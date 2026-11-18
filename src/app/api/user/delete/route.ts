import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = await req.json();
  const { passwordConfirm } = body;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Utilisateur introuvable" },
      { status: 404 },
    );
  }

  // If user registered with password, require password confirmation
  if (user.hashedPassword && passwordConfirm) {
    const isMatch = await verifyPassword(passwordConfirm, user.hashedPassword);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Mot de passe incorrect." },
        { status: 403 },
      );
    }
  }

  // Record audit log before deletion
  await prisma.auditLog.create({
    data: {
      action: "USER_ACCOUNT_DELETED",
      entityType: "USER",
      entityId: userId,
      metadata: { email: user.email, name: user.name },
    },
  });

  // Delete user (cascades or cleans up accounts and sessions)
  await prisma.user.delete({
    where: { id: userId },
  });

  return NextResponse.json({
    success: true,
    message: "Compte supprimé avec succès.",
  });
}
