const nodemailer = require("nodemailer");

const STORE_EMAIL = process.env.STORE_EMAIL || process.env.GMAIL_USER || "4msupplement@gmail.com";
const STORE_PHONE = "+91 75581 90490";
const STORE_ADDRESS =
  "First Floor, Shop No 3, Thirumalai Complex, No 6 & 7, Hassan Colony, IAF Road, Indra Nagar, Selaiyur, Chennai - 600073";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInr(amount) {
  return "₹" + Math.round(Number(amount) || 0).toLocaleString("en-IN");
}

function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getEmailConfigStatus() {
  if (process.env.GMAIL_APP_PASSWORD) {
    return { configured: true, provider: "gmail" };
  }
  if (process.env.RESEND_API_KEY) {
    return { configured: true, provider: "resend" };
  }
  return { configured: false, provider: null };
}

let cachedTransporter = null;

function getGmailTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const user = process.env.GMAIL_USER || STORE_EMAIL;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass }
  });
  return cachedTransporter;
}

async function sendMail({ to, subject, html, text, replyTo }) {
  const gmailTransporter = getGmailTransporter();
  if (gmailTransporter) {
    const fromAddr = process.env.GMAIL_USER || STORE_EMAIL;
    await gmailTransporter.sendMail({
      from: `"4M SUPPLEMENT" <${fromAddr}>`,
      to,
      replyTo: replyTo || fromAddr,
      subject,
      text,
      html
    });
    return { sent: true, provider: "gmail" };
  }

  if (process.env.RESEND_API_KEY) {
    const fromAddr = process.env.RESEND_FROM || "4M SUPPLEMENT <onboarding@resend.dev>";
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddr,
        to: Array.isArray(to) ? to : [to],
        reply_to: replyTo || STORE_EMAIL,
        subject,
        html,
        text
      })
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Resend API error ${resp.status}: ${errText}`);
    }
    return { sent: true, provider: "resend" };
  }

  return { sent: false, reason: "EMAIL_NOT_CONFIGURED" };
}

async function postToGoogleSheet(payload) {
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) return false;
  try {
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return resp.ok;
  } catch (err) {
    console.error("Google Sheet webhook failed:", err.message);
    return false;
  }
}

module.exports = {
  STORE_EMAIL,
  STORE_PHONE,
  STORE_ADDRESS,
  escapeHtml,
  formatInr,
  parseJsonBody,
  isValidEmail,
  getEmailConfigStatus,
  sendMail,
  postToGoogleSheet
};
