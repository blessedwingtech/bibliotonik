import PgBoss from "pg-boss";

export const PROCESSING_QUEUE_NAME = "document-processing";

export interface DocumentJobPayload {
  versionId: string;
  documentId: string;
  permanentIdentifier: string;
}

let bossInstance: PgBoss | null = null;

export async function getQueueBoss(): Promise<PgBoss> {
  if (!bossInstance) {
    const connectionString =
      process.env.DATABASE_URL ||
      "postgresql://bibliotonik_user:bibliotonik_secret@localhost:5432/bibliotonik";
    bossInstance = new PgBoss({
      connectionString,
      max: 5,
    });

    bossInstance.on("error", (err) => console.error("[pg-boss Error]:", err));
    await bossInstance.start();
  }
  return bossInstance;
}

/**
 * Enqueue a document version for asynchronous pipeline processing.
 */
export async function enqueueDocumentProcessing(
  payload: DocumentJobPayload,
): Promise<string | null> {
  try {
    const boss = await getQueueBoss();
    const jobId = await boss.send(PROCESSING_QUEUE_NAME, payload, {
      retryLimit: 3,
      retryBackoff: true,
      retryDelay: 30, // 30s initial retry delay
      expireInHours: 2,
    });
    return jobId;
  } catch (err) {
    console.error("[Queue] Failed to enqueue document processing job:", err);
    return null;
  }
}
