import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { defaultStorage } from "@/lib/services/storage/storageProvider";
import {
  checkAuthorQuotas,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/services/quotas/quotaService";
import { checkForDuplicates } from "@/lib/services/duplicate/duplicateChecker";
import { generatePermanentIdentifier } from "@/lib/identifiers";
import { mailService } from "@/lib/services/mail/mailService";
import { enqueueDocumentProcessing } from "@/lib/services/queue/jobQueue";
import crypto from "crypto";

function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentification requise pour déposer un document." },
        { status: 401 },
      );
    }

    const userId = session.user.id;
    const formData = await req.formData();

    // 1. Extract File
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier n'a été fourni." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: `Le fichier dépasse la taille maximale autorisée de ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} Mo.`,
        },
        { status: 400 },
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Seuls les fichiers au format PDF sont acceptés." },
        { status: 400 },
      );
    }

    // Read file buffer & calculate SHA-256
    const fileArrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(fileArrayBuffer);
    const sha256 = crypto.createHash("sha256").update(fileBuffer).digest("hex");

    // 2. Extract Metadata
    const title = (formData.get("title") as string)?.trim();
    const abstract = (formData.get("abstract") as string)?.trim();
    const type = (formData.get("type") as string) || "OTHER_INTELLECTUAL";
    const language = (formData.get("language") as string) || "fr";
    const publicationYear = parseInt(
      (formData.get("publicationYear") as string) ||
        `${new Date().getFullYear()}`,
      10,
    );
    const accessLevel = (formData.get("accessLevel") as any) || "OPEN_ACCESS";
    const license = (formData.get("license") as any) || "CC_BY";
    const institutionName =
      (formData.get("institutionName") as string)?.trim() || null;
    const defenseInstitution =
      (formData.get("defenseInstitution") as string)?.trim() || null;
    const hasInstitutionApproval =
      formData.get("hasInstitutionApproval") === "true";
    const isThirdPartyDeposit = formData.get("isThirdPartyDeposit") === "true";
    const thirdPartyStatement =
      (formData.get("thirdPartyStatement") as string)?.trim() || null;
    const honorDeclarationAccepted =
      formData.get("honorDeclarationAccepted") === "true";
    const contributorsRaw = formData.get("contributors") as string;
    const subjectsRaw = formData.get("subjects") as string;

    if (!title || title.length < 3) {
      return NextResponse.json(
        {
          error:
            "Le titre est obligatoire et doit comporter au moins 3 caractères.",
        },
        { status: 400 },
      );
    }

    if (!abstract || abstract.length < 10) {
      return NextResponse.json(
        {
          error:
            "Le résumé est obligatoire et doit comporter au moins 10 caractères.",
        },
        { status: 400 },
      );
    }

    if (!honorDeclarationAccepted) {
      return NextResponse.json(
        {
          error:
            "Vous devez accepter la déclaration sur l'honneur pour déposer un document.",
        },
        { status: 400 },
      );
    }

    // 3. Quotas validation
    const quotaCheck = await checkAuthorQuotas(userId, fileBuffer.length);
    if (!quotaCheck.allowed) {
      return NextResponse.json(
        {
          error: quotaCheck.reason,
          payHubUrl: quotaCheck.payHubUrl,
          limitReached: true,
        },
        { status: 403 },
      );
    }

    // 4. Duplicate validation (EF-09)
    const authorName = session.user.name || "Auteur";
    const dupCheck = await checkForDuplicates(sha256, title, authorName);
    if (dupCheck.isExactDuplicate) {
      return NextResponse.json(
        {
          error: `Ce fichier identique (SHA-256: ${sha256.substring(0, 8)}...) a déjà été déposé sur la plateforme sous le titre « ${dupCheck.duplicateTitle} ».`,
          duplicatePermanentId: dupCheck.duplicatePermanentId,
          isDuplicate: true,
        },
        { status: 409 },
      );
    }

    // 5. Generate identifiers
    const permanentIdentifier = generatePermanentIdentifier(publicationYear);
    const slugBase = slugify(title);
    const slug = `${slugBase.slice(0, 80)}-${permanentIdentifier}`;

    // 6. Store master file intact
    const storageKey = `masters/${permanentIdentifier}/${file.name}`;
    await defaultStorage.putObject({
      storageKey,
      buffer: fileBuffer,
      mimeType: "application/pdf",
    });

    // Parse contributors & subjects
    let contributorsList = [
      { name: authorName, order: 1, role: "AUTHOR", orcid: null },
    ];
    if (contributorsRaw) {
      try {
        const parsed = JSON.parse(contributorsRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          contributorsList = parsed;
        }
      } catch {}
    }

    // 6. Resolve or create Institution intelligently (deduplicating typos & aliases)
    let resolvedInstitutionId: string | null = null;
    let resolvedInstitutionName: string | null = institutionName;

    if (institutionName) {
      const normalize = (str: string) =>
        str
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .trim();
      const normInput = normalize(institutionName);

      try {
        const allInstitutions = await prisma.institution.findMany();
        const matched = allInstitutions.find((inst) => {
          if (normalize(inst.name) === normInput) return true;
          if (inst.acronym && normalize(inst.acronym) === normInput) return true;
          if (inst.aliases.some((a) => normalize(a) === normInput)) return true;
          return false;
        });

        if (matched) {
          resolvedInstitutionId = matched.id;
          resolvedInstitutionName = matched.name;
        } else {
          // Create new user-suggested institution (isVerified: false)
          const newInst = await prisma.institution.create({
            data: {
              name: institutionName,
              country: "HT",
              isVerified: false,
              aliases: [],
            },
          });
          resolvedInstitutionId = newInst.id;
          resolvedInstitutionName = newInst.name;
        }
      } catch (instErr) {
        console.warn("[Deposit] Institution auto-resolve warning:", instErr);
      }
    }

    // 7. Atomic Database Creation
    const createdDoc = await prisma.$transaction(async (tx) => {
      // Create Document
      const doc = await tx.document.create({
        data: {
          slug,
          permanentIdentifier,
          type: type as any,
          title,
          abstract,
          language,
          publicationYear,
          accessLevel,
          license,
          institutionId: resolvedInstitutionId,
          institutionName: resolvedInstitutionName,
          defenseInstitution,
          hasInstitutionApproval,
          isThirdPartyDeposit,
          thirdPartyStatement,
          honorDeclarationAccepted,
          status: "PUBLISHED", // Published directly once valid
          ownerId: userId,
        },
      });

      // Create DocumentVersion 1
      const version = await tx.documentVersion.create({
        data: {
          documentId: doc.id,
          versionNumber: 1,
          isCurrent: true,
        },
      });

      // Create FileAsset for MASTER
      await tx.fileAsset.create({
        data: {
          versionId: version.id,
          role: "MASTER",
          storageKey,
          sizeBytes: BigInt(fileBuffer.length),
          mimeType: "application/pdf",
          sha256,
        },
      });

      // Create Contributors
      for (let i = 0; i < contributorsList.length; i++) {
        const c = contributorsList[i];
        await tx.contributor.create({
          data: {
            documentId: doc.id,
            name: c.name || "Auteur",
            order: i + 1,
            role: c.role || "AUTHOR",
            orcid: c.orcid || null,
          },
        });
      }

      // Create ProcessingJob for background worker (Phase 2 pipeline)
      await tx.processingJob.create({
        data: {
          versionId: version.id,
          step: "PENDING_PIPELINE",
          status: "QUEUED",
        },
      });

      // Record AuditLog
      await tx.auditLog.create({
        data: {
          actorId: userId,
          action: "DOCUMENT_DEPOSITED_AND_PUBLISHED",
          entityType: "DOCUMENT",
          entityId: doc.id,
          metadata: {
            permanentIdentifier,
            sha256,
            sizeBytes: fileBuffer.length,
          },
        },
      });

      return { doc, versionId: version.id };
    });

    // Enqueue background processing job
    await enqueueDocumentProcessing({
      versionId: createdDoc.versionId,
      documentId: createdDoc.doc.id,
      permanentIdentifier,
    });

    // Send confirmation email
    if (session.user.email) {
      await mailService.sendDepositConfirmationEmail(
        session.user.email,
        title,
        permanentIdentifier,
      );
    }

    return NextResponse.json(
      {
        success: true,
        permanentIdentifier,
        slug: createdDoc.doc.slug,
        status: createdDoc.doc.status,
        message: "Document déposé et publié avec succès.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[Deposit API Error]:", error);
    return NextResponse.json(
      {
        error: "Une erreur est survenue lors de l'enregistrement du document.",
      },
      { status: 500 },
    );
  }
}
