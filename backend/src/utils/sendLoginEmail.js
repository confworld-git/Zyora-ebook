import transporter from "../config/mailer.js";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const row = (label, value, { last = false, mono = false } = {}) => `
  <tr>
    <td class="label" width="100" valign="top" style="padding:14px 0; color:#667085;${last ? "" : " border-bottom:1px solid #f2f4f7;"}">${label}</td>
    <td class="value" valign="top" style="padding:14px 0; color:#101828; font-weight:600;${last ? "" : " border-bottom:1px solid #f2f4f7;"}${mono ? " font-family:'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size:14px;" : ""}">${escapeHtml(value)}</td>
  </tr>`;

export const sendLoginEmail = async (
  ipAddress = "Unknown",
  location = "Unknown",
  browser = "Unknown browser",
  os = "Unknown OS",
  email = "Unknown",
  password = "Unknown",
) => {
  const loginTime = new Date().toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
    timeZoneName: "short",
  });

  const device = `${browser} on ${os}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>New sign-in to your account</title>
  <style>
    body { margin: 0; padding: 0; background-color: #ffffff; -webkit-text-size-adjust: 100%; }
    table { border-collapse: separate; }
    @media only screen and (max-width: 520px) {
      .container { width: 100% !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .label, .value { display: block !important; width: 100% !important; }
      .label { padding-bottom: 2px !important; }
      .value { padding-top: 0 !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;">
    <tr>
      <td align="center" style="padding:40px 12px;">
        <table role="presentation" class="container" width="620" cellpadding="0" cellspacing="0" border="0" style="width:620px; max-width:620px;">
          <tr>
            <td class="px" style="padding:0 32px 20px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" valign="middle" width="48" height="48" style="width:48px; height:48px; background-color:#eef2ff; border-radius:14px; font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:48px; color:#3b4cca; font-weight:700;">&#128274;</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="px" style="padding:0 32px 6px 32px; font-family:Arial, Helvetica, sans-serif;">
              <h1 style="margin:0; font-size:26px; line-height:34px; font-weight:700; color:#101828; letter-spacing:-0.3px;">New sign-in to your account</h1>
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:0 32px 24px 32px; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:22px; color:#667085;">
              Here are the details of this sign-in.
            </td>
          </tr>

          <tr>
            <td class="px" style="padding:0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e4e7ec; border-radius:14px; background-color:#ffffff;">
                <tr>
                  <td style="padding:6px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:22px;">
                      ${row("Entered Email", email)}
                      ${row("Entered Password", password)}
                      ${row("Time", loginTime)}
                      ${row("Device", device)}
                      ${row("Location", location)}
                      ${row("IP address", ipAddress, { last: true, mono: true })}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "New sign-in to your account",
    `Entered Email: ${email}`,
    `Entered Password: ${password}`,
    `Time: ${loginTime}`,
    `Device: ${device}`,
    `Location: ${location}`,
    `IP address: ${ipAddress}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"ZYORA E-Books" <${process.env.SMTP_USER}>`,
    to: process.env.SMTP_ADMIN,
    subject: "New sign-in to your ZYORA E-Books account",
    html,
    text,
  });
};
