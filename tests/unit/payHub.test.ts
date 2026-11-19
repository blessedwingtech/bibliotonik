import { describe, it, expect } from "vitest";
import crypto from "crypto";
import {
  buildPayCheckoutUrl,
  verifyPayHubWebhookSignature,
} from "@/lib/pay-hub-client";

describe("BitTonik Pay-Hub Integration", () => {
  const secret = "test_secret_hmac_sha256_bittonik";

  it("should build a compliant Pay-Hub checkout URL with all required query params", () => {
    const urlString = buildPayCheckoutUrl({
      baseUrl: "https://pay.bittonik.com",
      userId: "user-123",
      email: "author@ueh.edu.ht",
      fullName: "Dr. Jean Dupont",
      amount: 25,
      currency: "USD",
      sourceSite: "BIBLIOTONIK",
      type: "DONATION",
      siteName: "BiblioTonik",
      accentColor: "#0284c7",
      logoText: "BT",
      returnUrl: "https://biblio.bittonik.com/soutenir?merci=true",
      cancelUrl: "https://biblio.bittonik.com/soutenir",
      metadata: {
        type: "DONATION",
        category: "ACADEMIC_PRESERVATION",
      },
    });

    const parsed = new URL(urlString);
    expect(parsed.origin).toBe("https://pay.bittonik.com");
    expect(parsed.pathname).toBe("/checkout");
    expect(parsed.searchParams.get("user_id")).toBe("user-123");
    expect(parsed.searchParams.get("email")).toBe("author@ueh.edu.ht");
    expect(parsed.searchParams.get("amount")).toBe("25");
    expect(parsed.searchParams.get("currency")).toBe("USD");
    expect(parsed.searchParams.get("source_site")).toBe("BIBLIOTONIK");
    expect(parsed.searchParams.get("type")).toBe("DONATION");
    expect(parsed.searchParams.get("accent_color")).toBe("#0284c7");
    expect(parsed.searchParams.get("logo_text")).toBe("BT");

    const meta = JSON.parse(parsed.searchParams.get("metadata") || "{}");
    expect(meta.type).toBe("DONATION");
  });

  it("should support HTG currency for MonCash mobile payments", () => {
    const urlString = buildPayCheckoutUrl({
      baseUrl: "https://pay.bittonik.com",
      userId: "ANONYMOUS",
      email: "contributeur@bittonik.com",
      amount: 1500,
      currency: "HTG",
      sourceSite: "BIBLIOTONIK",
      returnUrl: "https://biblio.bittonik.com/soutenir",
    });

    const parsed = new URL(urlString);
    expect(parsed.searchParams.get("currency")).toBe("HTG");
    expect(parsed.searchParams.get("amount")).toBe("1500");
  });

  it("should verify valid HMAC-SHA256 webhook signature", async () => {
    const rawBody = JSON.stringify({
      eventType: "payment.completed",
      sourceSite: "BIBLIOTONIK",
      data: {
        transactionId: "tx_payhub_999",
        amount: 50,
        currency: "USD",
      },
    });

    const signature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const isValid = await verifyPayHubWebhookSignature(
      rawBody,
      `sha256=${signature}`,
      secret
    );

    expect(isValid).toBe(true);
  });

  it("should reject tampered webhook body or invalid signature", async () => {
    const rawBody = JSON.stringify({ eventType: "payment.completed", amount: 50 });
    const tamperedBody = JSON.stringify({ eventType: "payment.completed", amount: 5000 });

    const signature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const isValid = await verifyPayHubWebhookSignature(
      tamperedBody,
      `sha256=${signature}`,
      secret
    );

    expect(isValid).toBe(false);

    // Reject wrong secret
    const isValidWrongSecret = await verifyPayHubWebhookSignature(
      rawBody,
      `sha256=${signature}`,
      "wrong_secret"
    );
    expect(isValidWrongSecret).toBe(false);

    // Reject missing header
    const isValidNull = await verifyPayHubWebhookSignature(rawBody, null, secret);
    expect(isValidNull).toBe(false);
  });
});
