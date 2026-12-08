const {
  STORE_EMAIL,
  STORE_PHONE,
  escapeHtml,
  parseJsonBody,
  isValidEmail,
  sendMail,
  postToGoogleSheet
} = require("./_mailer");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = parseJsonBody(req);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const topic = String(body.topic || "Order Support").trim();
  const message = String(body.message || "").trim();

  if (!name || !isValidEmail(email) || !message) {
    return res.status(400).json({ ok: false, error: "Name, valid email, and message are required." });
  }

  const ticketId =
    typeof body.ticketId === "string" && /^4M-IN-\d{5}$/.test(body.ticketId)
      ? body.ticketId
      : "4M-IN-" + Math.floor(10000 + Math.random() * 89999);

  let storeEmailSent = false;
  let customerEmailSent = false;

  try {
    const r1 = await sendMail({
      to: STORE_EMAIL,
      replyTo: email,
      subject: `4M Inquiry [${ticketId}] — ${topic} (${name})`,
      text: `Ticket: ${ticketId}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "N/A"}\nTopic: ${topic}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;background:#0e0f14;color:#f5f5f7;border:1px solid #262934;border-radius:10px;">
          <h2 style="color:#ff3b48;margin-top:0;">New Inquiry ${escapeHtml(ticketId)}</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}<br/>
          <strong>Email:</strong> ${escapeHtml(email)}<br/>
          <strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}<br/>
          <strong>Topic:</strong> ${escapeHtml(topic)}</p>
          <div style="padding:14px;background:#151720;border-radius:8px;white-space:pre-wrap;">${escapeHtml(message)}</div>
        </div>`
    });
    storeEmailSent = Boolean(r1.sent);
  } catch (err) {
    console.error("Contact store email error:", err.message);
  }

  try {
    const r2 = await sendMail({
      to: email,
      replyTo: STORE_EMAIL,
      subject: `4M SUPPLEMENT Support Ticket ${ticketId} Received`,
      text: `Hi ${name},\n\nWe received your ${topic} inquiry (${ticketId}). Our Selaiyur, Chennai team will reply shortly.\nWhatsApp: ${STORE_PHONE}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;background:#0e0f14;color:#f5f5f7;border:1px solid #262934;border-radius:10px;">
          <h2 style="color:#ff3b48;margin-top:0;">Ticket ${escapeHtml(ticketId)} Received</h2>
          <p>Hi ${escapeHtml(name)}, thanks for contacting <strong>4M SUPPLEMENT</strong> regarding <strong>${escapeHtml(topic)}</strong>. Our team will reach out shortly, or message us directly on WhatsApp at ${escapeHtml(STORE_PHONE)}.</p>
        </div>`
    });
    customerEmailSent = Boolean(r2.sent);
  } catch (err) {
    console.error("Contact auto-reply error:", err.message);
  }

  const sheetLogged = await postToGoogleSheet({
    type: "contact",
    ticketId,
    date: new Date().toISOString(),
    name,
    email,
    phone,
    topic,
    message
  });

  return res.status(200).json({
    ok: true,
    ticketId,
    storeEmailSent,
    customerEmailSent,
    sheetLogged
  });
};
