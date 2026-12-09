import transporter from "../config/mailer.js";

const BRAND = {
  orange: "#fd7304",
  dark: "#000f52",
  cream: "#fff8f1",
  text: "#2b2622",
  muted: "#7a6f66",
};

// Prevent broken HTML / injection from names and titles
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const sendOrderEmail = async (order, downloads = []) => {
  // Emails can't run JavaScript (no document, no onClick).
  // A styled <a> link is the only reliable "button" in email clients.
  const downloadCards = downloads
    .map(
      (item, index) => `
      <tr>
        <td style="padding:0 0 14px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
            style="background:#ffffff;border:1px solid #f0e3d6;border-left:5px solid ${BRAND.orange};border-radius:10px;">
            <tr>
              <td style="padding:18px 20px;">
                <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${BRAND.orange};font-weight:bold;">
                  Ebook ${String(index + 1).padStart(2, "0")}
                </div>
                <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;color:${BRAND.text};margin:6px 0 14px 0;">
                  ${escapeHtml(item.title)}
                </div>
                <a href="${encodeURI(item.url)}" target="_blank" rel="noopener"
                  style="background:${BRAND.orange};color:#ffffff;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;
                         text-decoration:none;padding:12px 26px;border-radius:999px;display:inline-block;">
                  Download Ebook &rarr;
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>`,
    )
    .join("");

  const html = `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:0;background:${BRAND.cream};">
      <!-- Preheader (inbox preview text) -->
      <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
        Your ebooks are ready to download. Order ${escapeHtml(order.orderID)}.
      </div>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.cream};padding:30px 12px;">
        <tr>
          <td align="center">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0"
              style="max-width:600px;width:100%;font-family:Arial,sans-serif;border-radius:14px;overflow:hidden;background:#ffffff;">

              <!-- Header -->
              <tr>
                <td style="background:${BRAND.dark};padding:32px 30px;text-align:center;">
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:28px;letter-spacing:6px;color:#ffffff;">
                    ZYORA<span style="color:${BRAND.orange};"></span>
                  </div>
                  <div style="font-size:11px;letter-spacing:4px;color:#b9aea4;margin-top:6px;">E-BOOKS</div>
                </td>
              </tr>
              <tr><td style="height:4px;background:${BRAND.orange};line-height:4px;font-size:0;">&nbsp;</td></tr>

              <!-- Body -->
              <tr>
                <td style="padding:34px 30px 10px 30px;color:${BRAND.text};">
                  <h2 style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;">
                    Thank you for your purchase!
                  </h2>
                  <p style="margin:0 0 6px 0;font-size:15px;line-height:1.6;">Hello ${escapeHtml(order.name)},</p>
                  <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;">
                    Your payment has been verified. Your ebooks are ready below.
                  </p>

                  <!-- Order ID badge -->
                  <table role="presentation" cellpadding="0" cellspacing="0" style="background:${BRAND.cream};border:1px dashed ${BRAND.orange};border-radius:8px;margin-bottom:28px;">
                    <tr>
                      <td style="padding:10px 18px;font-size:13px;color:${BRAND.muted};">
                        ORDER ID &nbsp;
                        <strong style="color:${BRAND.text};font-size:14px;letter-spacing:1px;">${escapeHtml(order.orderID)}</strong>
                      </td>
                    </tr>
                  </table>

                  <h3 style="margin:0 0 14px 0;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${BRAND.muted};">
                    Your Purchased Ebooks
                  </h3>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${downloadCards}
                  </table>
                </td>
              </tr>

              <!-- Notice -->
              <tr>
                <td style="padding:6px 30px 30px 30px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.cream};border-radius:10px;">
                    <tr>
                      <td style="padding:16px 18px;font-size:13px;line-height:1.7;color:${BRAND.muted};">
                        &#9201; Download links expire after <strong style="color:${BRAND.text};">24 hours</strong>.<br />
                        &#128229; You can download your purchased ebooks <strong style="color:${BRAND.text};">only once per order</strong> within the 24-hour validity period.
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:${BRAND.dark};padding:22px 30px;text-align:center;font-size:12px;color:#b9aea4;">
                  Thank you for choosing <strong style="color:#ffffff;">ZYORA E-Books</strong>.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;

  // Plain-text fallback improves deliverability and supports text-only clients
  const text = [
    `Hello ${order.name},`,
    "",
    "Thank you for your purchase! Your payment has been verified.",
    `Order ID: ${order.orderID}`,
    "",
    "Your ebooks:",
    ...downloads.map((d) => `- ${d.title}: ${d.url}`),
    "",
    "Links expire after 24 hours. You can download your purchased ebooks only once per order within the 24-hour validity period.",
    "",
    "Thank you for choosing ZYORA E-Books!",
  ].join("\n");

  await transporter.sendMail({
    from: `"ZYORA E-Books" <${process.env.SMTP_USER}>`,
    to: order.email,
    subject: "Your ZYORA E-Books Purchase - Download Your Ebooks",
    html,
    text,
  });
};

export const sendOrderAdminAlert = async (order) => {
  if (!process.env.SMTP_ADMIN) {
    throw new Error("SMTP_ADMIN is not configured");
  }

  const formatPrice = (amount) => `$${Number(amount).toFixed(2)}`;

  const itemRows = order.items
    .map(
      (item, index) => `
        <tr>
          <td style="padding:14px 16px;border-bottom:1px solid #eef0f4;background:${index % 2 === 0 ? "#ffffff" : "#fafbfc"};font-size:14px;line-height:20px;color:#172033;">${escapeHtml(item.title)}</td>
          <td align="center" style="padding:14px 16px;border-bottom:1px solid #eef0f4;background:${index % 2 === 0 ? "#ffffff" : "#fafbfc"};font-size:14px;line-height:20px;color:#475069;">
            <span style="display:inline-block;min-width:28px;padding:2px 10px;border-radius:999px;background:#eef2ff;color:#3730a3;font-weight:bold;font-size:13px;">${item.quantity}</span>
          </td>
          <td align="right" style="padding:14px 16px;border-bottom:1px solid #eef0f4;background:${index % 2 === 0 ? "#ffffff" : "#fafbfc"};font-size:14px;line-height:20px;font-weight:bold;color:#172033;">${formatPrice(item.total)}</td>
        </tr>`,
    )
    .join("");

  const detailRow = (label, value) => `
    <tr>
      <td style="padding:8px 0;width:130px;font-size:12px;line-height:18px;text-transform:uppercase;letter-spacing:0.6px;color:#8a93a6;vertical-align:top;">${label}</td>
      <td style="padding:8px 0;font-size:14px;line-height:20px;color:#172033;font-weight:bold;word-break:break-word;">${value}</td>
    </tr>`;

  const html = `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>New order from zyora ebook</title>
      </head>
      <body style="margin:0;padding:0;background:#f3f4f8;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#172033;">
        <!-- Preheader (inbox preview text) -->
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
          ${escapeHtml(order.name)} just paid ${formatPrice(order.subtotal)} USD - Order ${escapeHtml(order.orderID)}
        </div>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f8;">
          <tr>
            <td align="center" style="padding:32px 12px;">

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(23,32,51,0.08);">

                <!-- Header -->
                <tr>
                  <td style="background:#172033;padding:28px 32px;">
                    <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#a5b4fc;font-weight:bold;">ZYORA E-Books</p>
                    <h1 style="margin:0;font-size:24px;line-height:30px;color:#ffffff;font-weight:bold;">New order from zyora ebook</h1>
                  </td>
                </tr>

                <!-- Accent bar -->
                <tr>
                  <td style="height:4px;line-height:4px;font-size:4px;background:#6366f1;">&nbsp;</td>
                </tr>

                <!-- Total highlight -->
                <tr>
                  <td style="padding:28px 32px 8px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;">
                      <tr>
                        <td style="padding:18px 20px;">
                          <p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#15803d;font-weight:bold;">&#10003; Payment received</p>
                          <p style="margin:0;font-size:28px;line-height:34px;font-weight:bold;color:#14532d;">${formatPrice(order.subtotal)} <span style="font-size:14px;font-weight:normal;color:#15803d;">USD</span></p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Customer & order details -->
                <tr>
                  <td style="padding:24px 32px 8px;">
                    <h2 style="margin:0 0 8px;font-size:15px;line-height:20px;color:#172033;text-transform:uppercase;letter-spacing:0.8px;">Order details</h2>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid #172033;">
                      ${detailRow("Order ID", escapeHtml(order.orderID))}
                      ${detailRow("Customer", escapeHtml(order.name))}
                      ${detailRow("Email", escapeHtml(order.email))}
                      ${detailRow("Phone", escapeHtml(order.number))}
                      ${detailRow("Payment ID", escapeHtml(order.paymentId))}
                    </table>
                  </td>
                </tr>

                <!-- Items -->
                <tr>
                  <td style="padding:20px 32px 8px;">
                    <h2 style="margin:0 0 12px;font-size:15px;line-height:20px;color:#172033;text-transform:uppercase;letter-spacing:0.8px;">Items ordered</h2>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border:1px solid #eef0f4;border-radius:10px;overflow:hidden;">
                      <thead>
                        <tr>
                          <th align="left" style="padding:12px 16px;background:#f3f4f8;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#475069;">Item</th>
                          <th align="center" style="padding:12px 16px;background:#f3f4f8;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#475069;">Qty</th>
                          <th align="right" style="padding:12px 16px;background:#f3f4f8;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#475069;">Total</th>
                        </tr>
                      </thead>
                      <tbody>${itemRows}</tbody>
                    </table>
                  </td>
                </tr>

                <!-- Order total -->
                <tr>
                  <td style="padding:8px 32px 32px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="right" style="padding:16px 4px 0;font-size:14px;color:#475069;">
                          Order total&nbsp;&nbsp;
                          <span style="font-size:20px;font-weight:bold;color:#172033;">${formatPrice(order.subtotal)} USD</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding:20px 32px;background:#fafbfc;border-top:1px solid #eef0f4;">
                    <p style="margin:0;font-size:12px;line-height:18px;color:#8a93a6;text-align:center;">
                      This is an automated admin notification from ZYORA E-Books.
                    </p>
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
    </html>`;

  const text = [
    "New paid order",
    `Order ID: ${order.orderID}`,
    `Customer: ${order.name}`,
    `Email: ${order.email}`,
    `Phone: ${order.number}`,
    `Payment ID: ${order.paymentId}`,
    "",
    "Items:",
    ...order.items.map(
      (item) => `- ${item.title} x ${item.quantity}: ${formatPrice(item.total)}`,
    ),
    "",
    `Order total: ${formatPrice(order.subtotal)} USD`,
  ].join("\n");

  await transporter.sendMail({
    from: `"ZYORA E-Books" <${process.env.SMTP_USER}>`,
    to: process.env.SMTP_ADMIN,
    subject: "New paid order - ZYORA E-Books",
    html,
    text,
  });
};
