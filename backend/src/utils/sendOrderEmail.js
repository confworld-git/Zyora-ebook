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
