import { and, asc, eq, lt, sql } from 'drizzle-orm';
import nodemailer from 'nodemailer';
import type { FastifyBaseLogger } from 'fastify';
import { emailOutbox, type Db, type DbOrTx } from '@episoft/db';
import type { Config } from '../config';
import { loadSettings } from '../modules/admin/settings-store';

// E-mail outbox (§4.16): e-mails are written in the business transaction, then sent
// by a background loop with retries. pg-boss (spec §7.2) can replace the loop in a later lot.

export interface EmailAttachment {
  filename: string;
  contentType: string;
  /** Base64, stored as is in the outbox. */
  contentBase64: string;
  /** An image shown inside the message (`cid:` in its HTML) rather than attached to it. */
  cid?: string;
}

export type MailChannel = 'DEFAULT' | 'ORDERS';

export interface OutgoingEmail {
  channel?: MailChannel;
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
}

export const EMAIL_DISABLED_NOTE = 'Envoi des courriels désactivé dans l’administration.';

/**
 * Writes the e-mail in the outbox. While sending is switched off (Administration › Paramètres)
 * it is recorded as FAILED with the reason instead, so nothing leaves the server and nobody
 * receives a stale message when sending is switched back on.
 */
export async function queueEmail(db: DbOrTx, email: OutgoingEmail): Promise<void> {
  const enabled = (await loadSettings(db))['email.enabled'].enabled;
  await db.insert(emailOutbox).values({
    ...email,
    attachments: email.attachments ?? null,
    ...(enabled ? {} : { status: 'FAILED' as const, lastError: EMAIL_DISABLED_NOTE }),
  });
}

/**
 * Once a message is sent, the images inside it (`cid:`, the header of the layout) are not kept in
 * the outbox: the same image would otherwise be stored again with every e-mail. The library still
 * has it, and the viewer of sent e-mails (monitoring.ts) shows it from there.
 */
export function withoutInlineImages(attachments: unknown): EmailAttachment[] | null {
  if (!Array.isArray(attachments)) return null;
  const kept = (attachments as EmailAttachment[]).filter((a) => !a.cid);
  return kept.length ? kept : null;
}

export function pdfAttachment(filename: string, pdf: Buffer): EmailAttachment {
  return { filename, contentType: 'application/pdf', contentBase64: pdf.toString('base64') };
}

const MAX_ATTEMPTS = 5;

/**
 * M6: how the application talks to the mail server. In production the session is encrypted or
 * nothing is sent: no fall back to clear text, where reset links and the SMTP password would travel.
 * Port 465 is encrypted from the start; any other port must upgrade with STARTTLS.
 */
export function smtpOptions(config: Config) {
  return {
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465,
    requireTLS: config.NODE_ENV === 'production' && config.SMTP_PORT !== 465,
    auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASSWORD } : undefined,
  };
}

/**
 * The account an e-mail leaves from (SIG-0017): the purchase orders have their own when it is
 * configured, everything else (and the orders without it) uses the common one.
 */
export function mailAccount(
  config: Config,
  channel: string,
): { channel: MailChannel; user: string | undefined; pass: string | undefined; from: string } {
  if (channel === 'ORDERS' && config.SMTP_ORDERS_USER && config.SMTP_ORDERS_PASSWORD)
    return {
      channel: 'ORDERS',
      user: config.SMTP_ORDERS_USER,
      pass: config.SMTP_ORDERS_PASSWORD,
      from: config.SMTP_ORDERS_FROM ?? config.SMTP_ORDERS_USER,
    };
  return {
    channel: 'DEFAULT',
    user: config.SMTP_USER,
    pass: config.SMTP_PASSWORD,
    from: config.SMTP_FROM,
  };
}

export function startMailer(db: Db, config: Config, log: FastifyBaseLogger): () => void {
  const transports = new Map<MailChannel, ReturnType<typeof nodemailer.createTransport>>();
  const transportOf = (channel: string) => {
    if (!config.SMTP_HOST) return null;
    const account = mailAccount(config, channel);
    let t = transports.get(account.channel);
    if (!t) {
      t = nodemailer.createTransport({
        ...smtpOptions(config),
        auth: account.user ? { user: account.user, pass: account.pass } : undefined,
      });
      transports.set(account.channel, t);
    }
    return t;
  };

  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await db.transaction(async (tx) => {
        // Switched off: what was waiting is dropped (not sent later, when it would be stale).
        if (!(await loadSettings(tx))['email.enabled'].enabled) {
          await tx
            .update(emailOutbox)
            .set({ status: 'FAILED', lastError: EMAIL_DISABLED_NOTE })
            .where(eq(emailOutbox.status, 'PENDING'));
          return;
        }
        const batch = await tx
          .select()
          .from(emailOutbox)
          .where(and(eq(emailOutbox.status, 'PENDING'), lt(emailOutbox.attempts, MAX_ATTEMPTS)))
          .orderBy(asc(emailOutbox.createdAt))
          .limit(10)
          .for('update', { skipLocked: true });
        for (const mail of batch) {
          const transport = transportOf(mail.channel);
          if (!transport) {
            // Without SMTP: in development, log the e-mail and mark it handled; otherwise keep it pending.
            if (config.NODE_ENV === 'development') {
              log.info(
                { to: mail.to, subject: mail.subject, text: mail.text },
                'e-mail (pas de SMTP)',
              );
              await tx
                .update(emailOutbox)
                .set({
                  status: 'SENT',
                  sentAt: new Date(),
                  lastError: 'journalisé, SMTP non configuré',
                })
                .where(eq(emailOutbox.id, mail.id));
            }
            continue;
          }
          try {
            await transport.sendMail({
              from: mailAccount(config, mail.channel).from,
              to: mail.to,
              subject: mail.subject,
              html: mail.html,
              text: mail.text ?? undefined,
              attachments: ((mail.attachments as EmailAttachment[] | null) ?? []).map((a) => ({
                filename: a.filename,
                contentType: a.contentType,
                content: Buffer.from(a.contentBase64, 'base64'),
                ...(a.cid ? { cid: a.cid, contentDisposition: 'inline' as const } : {}),
              })),
            });
            await tx
              .update(emailOutbox)
              .set({
                status: 'SENT',
                sentAt: new Date(),
                attempts: sql`${emailOutbox.attempts} + 1`,
                attachments: withoutInlineImages(mail.attachments),
              })
              .where(eq(emailOutbox.id, mail.id));
          } catch (e) {
            const attempts = mail.attempts + 1;
            await tx
              .update(emailOutbox)
              .set({
                attempts,
                lastError: String(e),
                status: attempts >= MAX_ATTEMPTS ? 'FAILED' : 'PENDING',
              })
              .where(eq(emailOutbox.id, mail.id));
            log.warn({ err: e, id: mail.id }, 'échec d’envoi de courriel');
          }
        }
      });
    } catch (e) {
      log.error({ err: e }, 'file d’envoi des courriels');
    } finally {
      running = false;
    }
  };

  const timer = setInterval(tick, 15_000);
  void tick();
  return () => clearInterval(timer);
}

export function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
}
