const { getEmailConfigStatus, STORE_EMAIL } = require("./_mailer");

module.exports = function handler(req, res) {
  const email = getEmailConfigStatus();
  res.status(200).json({
    status: "ok",
    store: "4M SUPPLEMENT",
    storeEmail: STORE_EMAIL,
    emailConfigured: email.configured,
    emailProvider: email.provider,
    sheetConfigured: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
    timestamp: new Date().toISOString()
  });
};
