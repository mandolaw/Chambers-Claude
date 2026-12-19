import nodemailer from "nodemailer";
import { Resend } from "resend";

// Sends through the Chambers Gmail account when GMAIL_USER and
// GMAIL_APP_PASSWORD are set (an app password, not the account's real one).
// Otherwise uses Resend, whose shared sender only reaches the Resend owner
// unless a verified domain is set in RESEND_FROM.
async function send(to: string, subject: string, html: string) {
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    const gmail = nodemailer.createTransport({
      service: "gmail",
      // Google shows app passwords in groups of four; the spaces aren't part of it
      auth: { user: GMAIL_USER.trim(), pass: GMAIL_APP_PASSWORD.replace(/\s/g, "") },
    });
    await gmail.sendMail({ from: { name: "Chambers", address: GMAIL_USER.trim() }, to, subject, html });
    return;
  }
  // The Resend SDK resolves with { error } instead of throwing. Throw
  // ourselves so callers' try/catch (and their logging) actually fires.
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.RESEND_FROM || "Chambers <onboarding@resend.dev>",
    to, subject, html,
  });
  if (error) throw new Error(`Resend error: ${error.message}`);
}

function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

const layout = (name: string, message: string, button: string, url: string, footer: string) => `
  <div style="font-family:Georgia,serif;background:#0B0B09;color:#E8DEC8;padding:32px;">
    <h1 style="font-weight:normal;color:#F2EDE0;">Chambers</h1>
    <p>Hi ${escapeHtml(name)},</p>
    <p>${message}</p>
    <p style="margin:28px 0;">
      <a href="${url}" style="display:inline-block;padding:12px 20px;background:#C8A86B;color:#0B0B09;text-decoration:none;font-family:sans-serif;font-size:13px;letter-spacing:1px;text-transform:uppercase;">${button}</a>
    </p>
    <p style="font-size:12px;color:#9A9080;">Or paste this link into your browser: ${url}</p>
    <p style="font-size:12px;color:#9A9080;">${footer}</p>
  </div>`;

export function sendVerificationEmail(to: string, name: string, token: string) {
  return send(to, "Verify your Chambers account", layout(
    name, "Confirm this email address to finish setting up your account and connect with real brothers.", "Verify Email",
    `${appUrl()}/api/auth/verify?token=${encodeURIComponent(token)}`,
    "This link expires in 24 hours. If you didn't create a Chambers account, you can ignore this email."));
}

export function sendPasswordResetEmail(to: string, name: string, token: string) {
  // After the # so the token never reaches server logs
  return send(to, "Reset your Chambers password", layout(
    name, "Use this link to choose a new password.", "Choose a New Password", `${appUrl()}/reset#${token}`,
    "This link works once and expires in 1 hour. If you didn't ask for it, you can ignore this email. Your password hasn't changed."));
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
