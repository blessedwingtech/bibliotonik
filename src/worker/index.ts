import PgBoss from "pg-boss";
import prisma from "@/lib/db";
import { defaultStorage } from "@/lib/services/storage/storageProvider";
import { clamavScanner } from "@/lib/services/antivirus/clamavScanner";
import { pdfProcessorService } from "@/lib/services/processor/pdfDerivatives";
import { mailService } from "@/lib/services/mail/mailService";
import {
  PROCESSING_QUEUE_NAME,
  DocumentJobPayload,
} from "@/lib/services/queue/jobQueue";

async function processDocumentJob(job: PgBoss.Job<DocumentJobPayload>) {
  const { versionId, permanentIdentifier } = job.data;
  const startTime = Date.now();

  console.log(
    `[Worker] Starting processing job for Version ${versionId} (${permanentIdentifier})...`,
  );

  // Fetch version, document, and MASTER asset
  const version = await prisma.documentVersion.findUnique({
    where: { id: versionId },
    include: {
      document: {
        include: {
          owner: true,
        },
      },
      files: true,
    },
  });

  if (!version) {
    console.error(`[Worker] Version ${versionId} not found in database.`);
    return;
  }

  const masterAsset = version.files.find((f) => f.role === "MASTER");
  if (!masterAsset) {
    console.error(`[Worker] No MASTER file found for version ${versionId}.`);
    return;
  }

  // Update or create ProcessingJob tracking step
  let processingRecord = await prisma.processingJob.findFirst({
    where: { versionId },
  });

  if (!processingRecord) {
    processingRecord = await prisma.processingJob.create({
      data: {
        versionId,
        step: "VIRUS_SCAN",
        status: "PROCESSING",
      },
    });
  } else {
    await prisma.processingJob.update({
      where: { id: processingRecord.id },
      data: {
        step: "VIRUS_SCAN",
        status: "PROCESSING",
      },
    });
  }

  try {
    // 1. Download Master File Buffer
    const masterBuffer = await defaultStorage.getObject(masterAsset.storageKey);

    // 2. Antivirus Scan
    const scan = await clamavScanner.scanBuffer(masterBuffer);
    if (scan.scanError) {
      throw new Error(
        `Analyse antivirus reportée (service indisponible) : ${scan.scanError}`,
      );
    }
    if (scan.isInfected) {
      console.warn(
        `[Worker] MALWARE DETECTED in version ${versionId}:`,
        scan.viruses,
      );

      await prisma.$transaction([
        prisma.processingJob.update({
          where: { id: processingRecord.id },
          data: {
            status: "FAILED",
            errorMessage: `Fichier infecté détecté: ${scan.viruses?.join(", ")}`,
          },
        }),
        prisma.document.update({
          where: { id: version.documentId },
          data: { status: "FLAGGED" },
        }),
        prisma.auditLog.create({
          data: {
            action: "VIRUS_DETECTED_FILE_FLAGGED",
            entityType: "DOCUMENT",
            entityId: version.documentId,
            metadata: { viruses: scan.viruses },
          },
        }),
      ]);

      return;
    }

    // 3. Generate Derivatives (PDF/A, Reading 150 DPI, Mobile 72-96 DPI, WebP Covers, OCR Text)
    await prisma.processingJob.update({
      where: { id: processingRecord.id },
      data: { step: "GENERATE_DERIVATIVES" },
    });

    const ocrLangs = [process.env.OCR_DEFAULT_LANG || "fra"];
    if (process.env.OCR_FALLBACK_LANGS) {
      ocrLangs.push(...process.env.OCR_FALLBACK_LANGS.split(","));
    }

    const derivatives = await pdfProcessorService.processPdf(
      masterBuffer,
      ocrLangs,
    );

    // 4. Store each derivative file into StorageProvider
    const uploadTasks = [
      {
        result: derivatives.pdfa,
        key: `derivatives/${permanentIdentifier}/archive_pdfa.pdf`,
      },
      {
        result: derivatives.reading,
        key: `derivatives/${permanentIdentifier}/reading.pdf`,
      },
      {
        result: derivatives.mobile,
        key: `derivatives/${permanentIdentifier}/mobile.pdf`,
      },
      {
        result: derivatives.coverSm,
        key: `covers/${permanentIdentifier}/cover_sm.webp`,
      },
      {
        result: derivatives.coverLg,
        key: `covers/${permanentIdentifier}/cover_lg.webp`,
      },
      {
        result: derivatives.ocrText,
        key: `ocr/${permanentIdentifier}/text.txt`,
      },
    ];

    for (const task of uploadTasks) {
      await defaultStorage.putObject({
        storageKey: task.key,
        buffer: task.result.buffer,
        mimeType: task.result.mimeType,
      });

      // Save asset record in database
      await prisma.fileAsset.create({
        data: {
          versionId,
          role: task.result.role,
          storageKey: task.key,
          sizeBytes: BigInt(task.result.sizeBytes),
          mimeType: task.result.mimeType,
          sha256: task.result.sha256,
          pageCount: task.result.pageCount || derivatives.pageCount,
        },
      });
    }

    const durationMs = Date.now() - startTime;

    // 5. Update Processing Job status to COMPLETED
    await prisma.processingJob.update({
      where: { id: processingRecord.id },
      data: {
        step: "COMPLETED",
        status: "COMPLETED",
        durationMs,
      },
    });

    // 6. Record Audit Log
    await prisma.auditLog.create({
      data: {
        action: "DOCUMENT_PIPELINE_COMPLETED",
        entityType: "DOCUMENT_VERSION",
        entityId: versionId,
        metadata: {
          permanentIdentifier,
          pageCount: derivatives.pageCount,
          durationMs,
        },
      },
    });

    console.log(
      `[Worker] Processing successfully completed for ${permanentIdentifier} in ${durationMs}ms.`,
    );
  } catch (err: any) {
    console.error(
      `[Worker] Error processing job for ${permanentIdentifier}:`,
      err,
    );
    await prisma.processingJob.update({
      where: { id: processingRecord.id },
      data: {
        status: "FAILED",
        errorMessage: err.message || "Erreur de traitement inconnue.",
        retryCount: { increment: 1 },
      },
    });
    throw err; // Allow pg-boss to trigger exponential backoff retry
  }
}

/**
 * Scheduled Integrity Verification Audit
 */
export async function runIntegrityAudit(): Promise<{
  checked: number;
  discrepancies: number;
}> {
  console.log("[Worker] Starting scheduled SHA-256 integrity audit...");
  const files = await prisma.fileAsset.findMany();
  let discrepancies = 0;

  for (const file of files) {
    try {
      const buffer = await defaultStorage.getObject(file.storageKey);
      const computedSha = pdfProcessorService.constructor.prototype.constructor
        .computeSha256
        ? pdfProcessorService.constructor.prototype.constructor.computeSha256(
            buffer,
          )
        : require("crypto").createHash("sha256").update(buffer).digest("hex");

      if (computedSha !== file.sha256) {
        discrepancies++;
        console.error(
          `[Worker Integrity ALERT] SHA-256 mismatch for Asset ${file.id} (${file.storageKey})!`,
        );
        await prisma.auditLog.create({
          data: {
            action: "INTEGRITY_MISMATCH_DETECTED",
            entityType: "FILE_ASSET",
            entityId: file.id,
            metadata: {
              expectedSha: file.sha256,
              actualSha: computedSha,
              storageKey: file.storageKey,
            },
          },
        });
      } else {
        await prisma.fileAsset.update({
          where: { id: file.id },
          data: { lastIntegrityCheck: new Date() },
        });
      }
    } catch (err) {
      console.warn(
        `[Worker Integrity] Could not read file ${file.storageKey}:`,
        err,
      );
    }
  }

  console.log(
    `[Worker] Integrity audit completed. Checked: ${files.length}, Discrepancies: ${discrepancies}`,
  );
  return { checked: files.length, discrepancies };
}

/**
 * Worker Main Daemon Entrypoint
 */
export async function startWorkerDaemon() {
  const connectionString =
    process.env.DATABASE_URL ||
    "postgresql://bibliotonik_user:bibliotonik_secret@localhost:5432/bibliotonik";
  const concurrency = parseInt(process.env.WORKER_CONCURRENCY || "2", 10);

  const boss = new PgBoss({
    connectionString,
    max: concurrency + 2,
  });

  boss.on("error", (err) => console.error("[Worker Boss Error]:", err));

  await boss.start();
  console.log(
    `[Worker] Connected to pg-boss queue. Registering worker with concurrency ${concurrency}...`,
  );

  await boss.work(PROCESSING_QUEUE_NAME, async (jobs: any) => {
    const jobList = Array.isArray(jobs) ? jobs : [jobs];
    for (const job of jobList) {
      await processDocumentJob(job);
    }
  });

  console.log(
    `[Worker] Ready and listening for jobs on queue '${PROCESSING_QUEUE_NAME}'.`,
  );
}

// Auto-start if invoked directly via tsx
if (require.main === module || process.argv[1]?.includes("worker")) {
  startWorkerDaemon().catch((err) => {
    console.error("[Worker Fatal Startup Error]:", err);
    process.exit(1);
  });
}
