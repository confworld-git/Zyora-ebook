import transporter from "../config/mailer.js";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const contactAlertTemplate = async (name, email, phone, message) => {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  const hasPhone = phone && phone !== "Not provided";

  const detailRow = (label, value, isLast = false) => `
    <tr>
      <td style="padding:14px 18px;width:100px;font-size:12px;line-height:18px;text-transform:uppercase;letter-spacing:0.6px;color:#8a93a6;vertical-align:top;${isLast ? "" : "border-bottom:1px solid #eef0f4;"}">${label}</td>
      <td style="padding:14px 18px;font-size:14px;line-height:20px;color:#172033;font-weight:bold;word-break:break-word;${isLast ? "" : "border-bottom:1px solid #eef0f4;"}">${value}</td>
    </tr>`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Contact Message</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f8;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#172033;">
  <!-- Preheader (inbox preview text) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    New message from ${safeName} via the ZYORA E-Books contact form
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f8;">
    <tr>
      <td align="center" style="padding:32px 12px;">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(23,32,51,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:#172033;padding:28px 32px;">
              <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#a5b4fc;font-weight:bold;">ZYORA E-Books</p>
              <h1 style="margin:0;font-size:24px;line-height:30px;color:#ffffff;font-weight:bold;">New contact message</h1>
            </td>
          </tr>

          <!-- Accent bar -->
          <tr>
            <td style="height:4px;line-height:4px;font-size:4px;background:#6366f1;">&nbsp;</td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding:28px 32px 4px;">
              <p style="margin:0;font-size:15px;line-height:24px;color:#475069;">
                Someone just reached out through your website's contact form.
              </p>
            </td>
          </tr>

          <!-- Details -->
          <tr>
            <td style="padding:20px 32px 8px;">
              <h2 style="margin:0 0 10px;font-size:15px;line-height:20px;color:#172033;text-transform:uppercase;letter-spacing:0.8px;">Sender details</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border:1px solid #eef0f4;border-radius:10px;overflow:hidden;background:#ffffff;">
                ${detailRow("Name", safeName)}
                ${detailRow(
                  "Email",
                  `<a href="mailto:${safeEmail}" style="color:#4f46e5;text-decoration:none;">${safeEmail}</a>`,
                )}
                ${detailRow(
                  "Phone",
                  hasPhone
                    ? `<a href="tel:${safePhone}" style="color:#4f46e5;text-decoration:none;">${safePhone}</a>`
                    : `<span style="color:#9ca3af;font-weight:normal;">Not provided</span>`,
                  true,
                )}
              </table>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="padding:20px 32px 8px;">
              <h2 style="margin:0 0 10px;font-size:15px;line-height:20px;color:#172033;text-transform:uppercase;letter-spacing:0.8px;">Message</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9ff;border-left:4px solid #6366f1;border-radius:6px;">
                <tr>
                  <td style="padding:18px 20px;font-size:15px;line-height:26px;color:#1f2937;word-break:break-word;">
                    ${safeMessage}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td align="center" style="padding:28px 32px 36px;">
              <a href="mailto:${safeEmail}?subject=${encodeURIComponent("Re: Your message to ZYORA E-Books")}"
                 style="display:inline-block;background:#6366f1;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:14px 32px;border-radius:8px;">
                Reply to ${safeName} &rarr;
              </a>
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

  await transporter.sendMail({
    from: `"Website Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.SMTP_ADMIN,
    subject: `New message from zyora ebook`,
    html: html,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`,
  });
};