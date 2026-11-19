import { NextRequest, NextResponse } from "next/server";
import { verifyPayHubWebhookSignature } from "@/lib/pay-hub-client";
import prisma from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-payhub-signature");
    const secret = process.env.PAY_HUB_WEBHOOK_SECRET;

    if (!secret) {
      console.error("[Pay-Hub Webhook] PAY_HUB_WEBHOOK_SECRET non configuré dans le .env");
      return NextResponse.json({ error: "Configuration manquante" }, { status: 500 });
    }

    // 1. Validation cryptographique HMAC-SHA256
    const isValid = await verifyPayHubWebhookSignature(rawBody, signature, secret);
    if (!isValid) {
      console.warn("[Pay-Hub Webhook] Signature HMAC invalide rejetée");
      return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
    }

    // 2. Décodage du payload normalisé
    const payload = JSON.parse(rawBody);
    const { eventType, event, sourceSite, data } = payload;
    const currentEvent = eventType || event;

    console.log(`[Pay-Hub Webhook] Événement reçu : ${currentEvent} pour ${sourceSite}`, data);

    // 3. Traitement métier selon l'événement
    switch (currentEvent) {
      case "payment.completed": {
        // data.satelliteUserId : l'identifiant de l'utilisateur (ou "ANONYMOUS")
        // data.amount : montant réglé
        // data.currency : USD, HTG, EUR...
        // data.transactionId : id de transaction unique Pay-Hub
        // data.metadata : métadonnées transmises lors du checkout
        
        const metadata = data?.metadata || {};
        const userId = data?.satelliteUserId || metadata?.userId || null;

        // Trace transaction in AuditLog
        await prisma.auditLog.create({
          data: {
            actorId: userId && userId !== "ANONYMOUS" ? userId : null,
            action: metadata?.type === "DONATION" ? "PAY_HUB_DONATION_COMPLETED" : "PAY_HUB_PAYMENT_COMPLETED",
            entityType: "TRANSACTION",
            entityId: data?.transactionId || `tx-${Date.now()}`,
            metadata: {
              amount: data?.amount,
              currency: data?.currency,
              type: metadata?.type || "ONE_TIME",
              planId: data?.planId || metadata?.planId,
              upgradeStorageMb: metadata?.upgradeStorageMb,
              clientEmail: data?.clientEmail || metadata?.email,
            },
          },
        });
        break;
      }

      case "subscription.created":
      case "subscription.updated":
      case "subscription.renewed":
      case "subscription.reactivated": {
        // Enregistrement d'un abonnement de mécénat institutionnel ou d'extension de quota récurrente
        const metadata = data?.metadata || {};
        const userId = data?.satelliteUserId || metadata?.userId || null;

        await prisma.auditLog.create({
          data: {
            actorId: userId && userId !== "ANONYMOUS" ? userId : null,
            action: `PAY_HUB_SUBSCRIPTION_${currentEvent.split(".")[1].toUpperCase()}`,
            entityType: "SUBSCRIPTION",
            entityId: data?.subscriptionId || data?.planId || `sub-${Date.now()}`,
            metadata: {
              planId: data?.planId,
              clientEmail: data?.clientEmail,
              nextDueDate: data?.nextDueDate,
            },
          },
        });
        break;
      }

      case "subscription.suspended":
      case "subscription.canceled": {
        const metadata = data?.metadata || {};
        const userId = data?.satelliteUserId || metadata?.userId || null;

        await prisma.auditLog.create({
          data: {
            actorId: userId && userId !== "ANONYMOUS" ? userId : null,
            action: `PAY_HUB_SUBSCRIPTION_${currentEvent.split(".")[1].toUpperCase()}`,
            entityType: "SUBSCRIPTION",
            entityId: data?.subscriptionId || `sub-${Date.now()}`,
            metadata: {
              status: currentEvent,
              clientEmail: data?.clientEmail,
            },
          },
        });
        break;
      }

      case "payout.succeeded": {
        break;
      }

      default:
        console.log(`[Pay-Hub Webhook] Événement ignoré : ${currentEvent}`);
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("[Pay-Hub Webhook] Erreur interne :", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
