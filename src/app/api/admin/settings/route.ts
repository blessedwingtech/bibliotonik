import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import {
  getPlatformSettings,
  updatePlatformSettings,
  MIN_FILE_SIZE_MB,
  MAX_ALLOWED_FILE_SIZE_MB,
} from "@/lib/services/settings/platformSettings";

const settingsSchema = z.object({
  maxFileSizeMb: z
    .number()
    .int()
    .min(MIN_FILE_SIZE_MB)
    .max(MAX_ALLOWED_FILE_SIZE_MB)
    .optional(),
  firstDepositApprovedDefault: z.boolean().optional(),
  showSeedData: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Accès réservé aux administrateurs." },
      { status: 403 },
    );
  }

  const settings = await getPlatformSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Accès réservé aux administrateurs." },
      { status: 403 },
    );
  }

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Paramètres invalides.", details: parsed.error.format() },
      { status: 400 },
    );
  }

  const updated = await updatePlatformSettings(parsed.data);

  // Ensure legacy seeded documents (dummy-sha256-*) are tagged isSeed=true
  if (parsed.data.showSeedData === false) {
    await prisma.document
      .updateMany({
        where: {
          isSeed: false,
          versions: {
            some: { files: { some: { sha256: { startsWith: "dummy-sha256-" } } } },
          },
        },
        data: { isSeed: true },
      })
      .catch(() => {});
  }

  await prisma.auditLog
    .create({
      data: {
        actorId: session.user.id,
        action: "ADMIN_SETTINGS_UPDATED",
        entityType: "PLATFORM_SETTING",
        entityId: "global",
        metadata: {
          maxFileSizeMb: updated.maxFileSizeMb,
          firstDepositApprovedDefault: updated.firstDepositApprovedDefault,
          showSeedData: updated.showSeedData,
        },
      },
    })
    .catch(() => {});

  return NextResponse.json({
    success: true,
    settings: updated,
    message: "Paramètres globaux enregistrés.",
  });
}
