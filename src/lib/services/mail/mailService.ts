import nodemailer from "nodemailer";

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface IMailService {
  sendEmail(
    options: SendMailOptions,
  ): Promise<{ success: boolean; messageId?: string; fallbackUsed?: boolean }>;
  sendVerificationEmail(
    to: string,
    token: string,
    name: string,
  ): Promise<boolean>;
  sendPasswordResetEmail(
    to: string,
    token: string,
    name: string,
  ): Promise<boolean>;
  sendDepositConfirmationEmail(
    to: string,
    documentTitle: string,
    permanentId: string,
  ): Promise<boolean>;
}

class MailService implements IMailService {
  private primaryTransporter: nodemailer.Transporter | null = null;
  private fallbackTransporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initTransporters();
  }

  private initTransporters() {
    // Primary SMTP (e.g. mail.bittonik.com)
    if (process.env.SMTP_HOST) {
      this.primaryTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587", 10),
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS || "",
            }
          : undefined,
      });
    }

    // Fallback SMTP (e.g. Gmail)
    if (process.env.SMTP_FALLBACK_USER && process.env.SMTP_FALLBACK_PASS) {
      this.fallbackTransporter = nodemailer.createTransport({
        host: process.env.SMTP_FALLBACK_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_FALLBACK_PORT || "465", 10),
        secure: process.env.SMTP_FALLBACK_SECURE !== "false",
        auth: {
          user: process.env.SMTP_FALLBACK_USER,
          pass: process.env.SMTP_FALLBACK_PASS,
        },
      });
    }
  }

  public async sendEmail(
    options: SendMailOptions,
  ): Promise<{ success: boolean; messageId?: string; fallbackUsed?: boolean }> {
    const from =
      process.env.SMTP_FROM || '"BiblioTonik" <no-reply@bibliotonik.org>';

    // In local development without configured SMTP, log email to console cleanly
    if (!this.primaryTransporter && !this.fallbackTransporter) {
      console.log(
        `[Dev MailService] To: ${options.to} | Subject: ${options.subject}`,
      );
      return { success: true, messageId: "dev-simulated-id" };
    }

    // Try Primary SMTP
    if (this.primaryTransporter) {
      try {
        const info = await this.primaryTransporter.sendMail({
          from,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });
        return {
          success: true,
          messageId: info.messageId,
          fallbackUsed: false,
        };
      } catch (primaryError) {
        console.warn(
          "[MailService] Primary SMTP failed, attempting fallback transporter...",
          primaryError,
        );
      }
    }

    // Try Fallback SMTP (Gmail)
    if (this.fallbackTransporter) {
      try {
        const info = await this.fallbackTransporter.sendMail({
          from: process.env.SMTP_FALLBACK_USER || from,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });
        return { success: true, messageId: info.messageId, fallbackUsed: true };
      } catch (fallbackError) {
        console.error(
          "[MailService] Fallback SMTP also failed:",
          fallbackError,
        );
        return { success: false };
      }
    }

    return { success: false };
  }

  public async sendVerificationEmail(
    to: string,
    token: string,
    name: string,
  ): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verificationUrl = `${appUrl}/api/auth/verify-email?token=${token}&email=${encodeURIComponent(to)}`;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1c252e; border: 1px solid #e2e8f0; border-radius: 6px;">
        <h2 style="font-family: serif; color: #1b3c56; margin-top: 0;">Bienvenue sur BiblioTonik</h2>
        <p>Bonjour ${name},</p>
        <p>Merci pour votre inscription. Afin d'activer pleinement votre compte et pouvoir déposer vos écrits, veuillez confirmer votre adresse email en cliquant sur le lien ci-dessous :</p>
        <p style="margin: 24px 0;">
          <a href="${verificationUrl}" style="background-color: #1b3c56; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 14px; display: inline-block;">
            Vérifier mon adresse email
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">Si le bouton ne fonctionne pas, copiez-collez ce lien dans votre navigateur :<br/>${verificationUrl}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="font-size: 11px; color: #94a3b8;">BiblioTonik — Dépôt numérique indépendant pour la préservation et la diffusion du savoir.</p>
      </div>
    `;

    const res = await this.sendEmail({
      to,
      subject: "Vérification de votre compte BiblioTonik",
      html,
    });
    return res.success;
  }

  public async sendPasswordResetEmail(
    to: string,
    token: string,
    name: string,
  ): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/reinitialisation-mot-de-passe?token=${token}&email=${encodeURIComponent(to)}`;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1c252e; border: 1px solid #e2e8f0; border-radius: 6px;">
        <h2 style="font-family: serif; color: #1b3c56; margin-top: 0;">Réinitialisation de votre mot de passe</h2>
        <p>Bonjour ${name},</p>
        <p>Nous avons reçu une demande de réinitialisation de votre mot de passe. Cliquez sur le lien ci-dessous pour en choisir un nouveau (valable 2 heures) :</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #1b3c56; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 14px; display: inline-block;">
            Réinitialiser mon mot de passe
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer ce message en toute sécurité.</p>
      </div>
    `;

    const res = await this.sendEmail({
      to,
      subject: "Réinitialisation de votre mot de passe BiblioTonik",
      html,
    });
    return res.success;
  }

  public async sendDepositConfirmationEmail(
    to: string,
    documentTitle: string,
    permanentId: string,
  ): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const docUrl = `${appUrl}/documents/${permanentId}`;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1c252e; border: 1px solid #e2e8f0; border-radius: 6px;">
        <h2 style="font-family: serif; color: #1b3c56; margin-top: 0;">Votre dépôt est enregistré</h2>
        <p>Votre document <strong>« ${documentTitle} »</strong> a été déposé avec succès sur BiblioTonik.</p>
        <p>Identifiant permanent attribué : <code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${permanentId}</code></p>
        <p style="margin: 20px 0;">
          <a href="${docUrl}" style="background-color: #1b3c56; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 4px; font-size: 14px; display: inline-block;">
            Consulter la notice en ligne
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">La chaîne de traitement prépare actuellement les versions de conservation (PDF/A), de lecture et les couvertures.</p>
      </div>
    `;

    const res = await this.sendEmail({
      to,
      subject: `Dépôt confirmé : ${documentTitle}`,
      html,
    });
    return res.success;
  }
}

export const mailService = new MailService();
export default mailService;
