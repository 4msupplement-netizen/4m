const {
  STORE_EMAIL,
  STORE_PHONE,
  STORE_ADDRESS,
  escapeHtml,
  formatInr,
  parseJsonBody,
  isValidEmail,
  sendMail,
  postToGoogleSheet
} = require("./_mailer");

const FREE_SHIPPING_THRESHOLD = 4000;
const STANDARD_SHIPPING_FEE = 149;
const EXPRESS_SHIPPING_FEE = 299;

function buildItemsTableHtml(items) {
  const rows = items
    .map((item) => {
      const qty = Math.max(1, parseInt(item.qty, 10) || 1);
      const price = Math.max(0, Number(item.price) || 0);
      return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #262934;color:#f5f5f7;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="font-size:12px;color:#9ea4b3;">${escapeHtml(item.flavor || "Standard")} • ${escapeHtml(item.size || "")}</span>
          </td>
          <td style="padding:10px;border-bottom:1px solid #262934;text-align:center;color:#f5f5f7;">${qty}</td>
          <td style="padding:10px;border-bottom:1px solid #262934;text-align:right;color:#f5f5f7;font-weight:700;">${formatInr(price * qty)}</td>
        </tr>`;
    })
    .join("");

  return `
    <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#121318;border:1px solid #262934;border-radius:8px;overflow:hidden;">
      <thead>
        <tr style="background:#1a1c24;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#9ea4b3;">
          <th style="padding:10px;">Item</th>
          <th style="padding:10px;text-align:center;">Qty</th>
          <th style="padding:10px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function buildEmailShell({ badge, heading, intro, bodyHtml }) {
  return `
  <div style="margin:0;padding:24px;background:#070709;font-family:Arial,Helvetica,sans-serif;color:#f5f5f7;">
    <div style="max-width:640px;margin:0 auto;background:#0e0f14;border:1px solid #262934;border-radius:12px;overflow:hidden;">
      <div style="padding:20px 24px;background:linear-gradient(135deg,#18090c,#0e0f14);border-bottom:2px solid #e11d2a;">
        <div style="font-size:11px;letter-spacing:2px;font-weight:700;color:#ff3b48;text-transform:uppercase;">${escapeHtml(badge)}</div>
        <h1 style="margin:6px 0 0;font-size:22px;color:#ffffff;">${escapeHtml(heading)}</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 18px;line-height:1.55;color:#d2d6e0;">${intro}</p>
        ${bodyHtml}
      </div>
      <div style="padding:16px 24px;background:#090a0d;border-top:1px solid #262934;font-size:12px;color:#8e94a4;line-height:1.5;">
        <strong style="color:#ffffff;">4M SUPPLEMENT</strong> • ${escapeHtml(STORE_ADDRESS)}<br/>
        Phone / WhatsApp: ${escapeHtml(STORE_PHONE)} • Email: ${escapeHtml(STORE_EMAIL)}
      </div>
    </div>
  </div>`;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = parseJsonBody(req);
  const customer = body.customer || {};
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customer.name || !isValidEmail(customer.email) || !customer.phone || !customer.address) {
    return res.status(400).json({ ok: false, error: "Please complete all required customer fields." });
  }
  if (rawItems.length === 0) {
    return res.status(400).json({ ok: false, error: "Your order must contain at least one item." });
  }

  const items = rawItems.map((i) => ({
    id: String(i.id || ""),
    name: String(i.name || "Supplement Item"),
    flavor: String(i.flavor || "Standard"),
    size: String(i.size || ""),
    qty: Math.max(1, parseInt(i.qty, 10) || 1),
    price: Math.max(0, Number(i.price) || 0)
  }));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliverySpeed = body.deliverySpeed === "express" ? "express" : body.deliverySpeed === "pickup" ? "pickup" : "standard";
  const shipping =
    deliverySpeed === "pickup"
      ? 0
      : deliverySpeed === "express"
      ? EXPRESS_SHIPPING_FEE
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  const orderId =
    typeof body.orderId === "string" && /^4M-\d{4}-\d{4,6}$/.test(body.orderId)
      ? body.orderId
      : "4M-2026-" + Math.floor(1000 + Math.random() * 9000);

  const deliveryMethod =
    deliverySpeed === "express"
      ? "Express 24h Air"
      : deliverySpeed === "pickup"
      ? "Store Pickup (Selaiyur, Chennai)"
      : "Standard Dispatch";
  const paymentMethod = String(body.paymentMethod || "Prepaid UPI QR Booking");
  const utr = String(body.utr || "").trim().slice(0, 40);
  const upiId = String(body.upiId || "").trim().slice(0, 80);

  const utrBanner = utr
    ? `<div style="margin-top:14px;padding:12px 14px;background:#0e2417;border:1px solid #1ea952;border-radius:8px;color:#b8f7cf;font-size:14px;">
        <strong>PREPAID UPI BOOKING — VERIFY UTR:</strong> <code style="font-size:15px;color:#ffffff;">${escapeHtml(utr)}</code>
        ${upiId ? `<br/><span style="font-size:12px;color:#8ee8b0;">Paid to UPI ID: ${escapeHtml(upiId)}</span>` : ""}
      </div>`
    : "";

  const summaryBlock = `
    ${utrBanner}
    <div style="margin-top:16px;padding:14px;background:#121318;border:1px solid #262934;border-radius:8px;font-size:14px;line-height:1.7;">
      <div><strong>Order ID:</strong> ${escapeHtml(orderId)}</div>
      <div><strong>Delivery:</strong> ${escapeHtml(deliveryMethod)}</div>
      <div><strong>Payment:</strong> ${escapeHtml(paymentMethod)}</div>
      ${utr ? `<div><strong>UPI Ref / UTR:</strong> ${escapeHtml(utr)}</div>` : ""}
      <div><strong>Subtotal:</strong> ${formatInr(subtotal)}</div>
      <div><strong>Shipping:</strong> ${shipping === 0 ? "FREE" : formatInr(shipping)}</div>
      <div style="font-size:17px;color:#ff3b48;"><strong>Total Payable: ${formatInr(total)}</strong></div>
    </div>
    <div style="margin-top:14px;padding:14px;background:#121318;border:1px solid #262934;border-radius:8px;font-size:13px;line-height:1.6;color:#d2d6e0;">
      <strong>Customer:</strong> ${escapeHtml(customer.name)}<br/>
      <strong>Phone / WhatsApp:</strong> ${escapeHtml(customer.phone)}<br/>
      <strong>Email:</strong> ${escapeHtml(customer.email)}<br/>
      <strong>Address:</strong> ${escapeHtml(customer.address)}
    </div>`;

  const itemsTable = buildItemsTableHtml(items);
  const cleanPhone = String(customer.phone).replace(/\D/g, "");
  const waCustomerBtn = cleanPhone
    ? `<p style="margin-top:16px;"><a href="https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}" style="display:inline-block;padding:10px 16px;background:#1ea952;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Message Customer on WhatsApp</a></p>`
    : "";

  const plainLines = [
    `4M SUPPLEMENT ORDER ${orderId}`,
    `Customer: ${customer.name} (${customer.phone} | ${customer.email})`,
    `Address: ${customer.address}`,
    `Delivery: ${deliveryMethod} | Payment: ${paymentMethod}`,
    "",
    ...items.map((i, idx) => `${idx + 1}. ${i.name} (${i.flavor} • ${i.size}) × ${i.qty} = ${formatInr(i.price * i.qty)}`),
    "",
    `Subtotal: ${formatInr(subtotal)}`,
    `Shipping: ${shipping === 0 ? "FREE" : formatInr(shipping)}`,
    `Total Payable: ${formatInr(total)}`
  ].join("\n");

  let storeEmailResult = { sent: false, reason: "SKIPPED" };
  let customerEmailResult = { sent: false, reason: "SKIPPED" };

  try {
    storeEmailResult = await sendMail({
      to: STORE_EMAIL,
      replyTo: customer.email.trim(),
      subject: `New 4M Order ${orderId} — ${formatInr(total)} (${customer.name})`,
      text: plainLines,
      html: buildEmailShell({
        badge: "NEW ONLINE ORDER ALERT",
        heading: `Order ${orderId} Received`,
        intro: `A new online order has been placed on the 4M SUPPLEMENT store.`,
        bodyHtml: itemsTable + summaryBlock + waCustomerBtn
      })
    });
  } catch (err) {
    console.error("Failed to email store admin:", err.message);
    storeEmailResult = { sent: false, reason: err.message };
  }

  try {
    customerEmailResult = await sendMail({
      to: customer.email.trim(),
      replyTo: STORE_EMAIL,
      subject: `Your 4M SUPPLEMENT Order Receipt (${orderId})`,
      text: `Thank you for ordering from 4M SUPPLEMENT!\n\n${plainLines}\n\nFor fast dispatch updates, message us on WhatsApp: ${STORE_PHONE}`,
      html: buildEmailShell({
        badge: "OFFICIAL ORDER RECEIPT",
        heading: `Thank You, ${customer.name}!`,
        intro: `Your 4M SUPPLEMENT order <strong>${escapeHtml(orderId)}</strong> is confirmed and queued for dispatch from our Selaiyur, Chennai flagship store.`,
        bodyHtml: itemsTable + summaryBlock
      })
    });
  } catch (err) {
    console.error("Failed to email customer receipt:", err.message);
    customerEmailResult = { sent: false, reason: err.message };
  }

  const sheetLogged = await postToGoogleSheet({
    type: "order",
    orderId,
    date: new Date().toISOString(),
    customer,
    items,
    subtotal,
    shipping,
    total,
    deliveryMethod,
    paymentMethod
  });

  return res.status(200).json({
    ok: true,
    orderId,
    subtotal,
    shipping,
    total,
    deliveryMethod,
    paymentMethod,
    storeEmailSent: Boolean(storeEmailResult.sent),
    customerEmailSent: Boolean(customerEmailResult.sent),
    provider: storeEmailResult.provider || customerEmailResult.provider || null,
    sheetLogged
  });
};
