# Deploy 4M SUPPLEMENT Publicly on Vercel (with Real Email Receipts & Optional Google Sheets Order Log)

Your project is pre-configured with Vercel Serverless Functions:
- `POST /api/order` — validates orders, sends an HTML order alert to **4msupplement@gmail.com**, emails an official receipt to the customer's inbox, and optionally logs the order to Google Sheets.
- `POST /api/contact` — emails contact & wholesale inquiries to **4msupplement@gmail.com** and sends an acknowledgment reply to the customer.
- `GET /api/health` — checks whether email and Google Sheets integrations are active.

---

## Step 1: Create a Gmail App Password (for `4msupplement@gmail.com`)
1. Sign in to Google Account for `4msupplement@gmail.com`.
2. Turn on **2-Step Verification** in Security settings (required by Google for App Passwords).
3. Go to [Google App Passwords](https://myaccount.google.com/apppasswords), create an app password named **4M Vercel Store**, and copy the 16-character password.

---

## Step 2: Deploy to Vercel so Everyone Can Access It
1. Push this folder (`4mgym_supplement`) to a GitHub repository (or install Node.js and run `npx vercel --prod` from inside this folder).
2. In [Vercel Dashboard](https://vercel.com/new), import the repository (Framework Preset: **Other**, Root Directory: `./`).
3. Click **Deploy**. Vercel will install `nodemailer` from `package.json`, publish the static site + `/api/*` endpoints, and give you a public URL (`https://your-project.vercel.app`).

---

## Step 3: Add Environment Variables in Vercel
In your Vercel Project → **Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `STORE_EMAIL` | `4msupplement@gmail.com` |
| `GMAIL_USER` | `4msupplement@gmail.com` |
| `GMAIL_APP_PASSWORD` | *(the 16-character password from Step 1)* |

Click **Redeploy** once after saving environment variables, then visit `https://your-site.vercel.app/api/health` and confirm `"emailConfigured": true`.

---

## Optional: Save All Customer Orders in Google Sheets
1. Create a Google Sheet with two tabs (`Orders` and `Inquiries`) and open **Extensions → Apps Script**.
2. Paste:
   ```javascript
   function doPost(e) {
     var data = JSON.parse(e.postData.contents);
     var ss = SpreadsheetApp.getActiveSpreadsheet();
     if (data.type === "order") {
       var s = ss.getSheetByName("Orders") || ss.insertSheet("Orders");
       var summary = (data.items || []).map(function(i){ return i.qty + "x " + i.name + " (" + i.size + ")"; }).join(", ");
       s.appendRow([data.date, data.orderId, data.customer.name, data.customer.phone, data.customer.email, data.customer.address, summary, data.total, data.paymentMethod, data.deliveryMethod]);
     } else {
       var c = ss.getSheetByName("Inquiries") || ss.insertSheet("Inquiries");
       c.appendRow([data.date, data.ticketId, data.name, data.email, data.phone, data.topic, data.message]);
     }
     return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. Click **Deploy → New deployment → Web app** (Execute as: **Me**, Who has access: **Anyone**) and copy the Web App URL.
4. Add `GOOGLE_SHEET_WEBHOOK_URL` with that URL in Vercel Environment Variables and redeploy.
