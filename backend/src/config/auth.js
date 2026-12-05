export const ADMIN_SESSION_COOKIE =
  process.env.NODE_ENV === "production"
    ? "__Host-zyora-admin"
    : "zyora-admin-session";

export const ADMIN_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }
  return secret;
};

export const getClientOrigin = () => {
  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL must be configured for admin authentication.");
  }

  let url;
  try {
    url = new URL(process.env.CLIENT_URL);
  } catch {
    throw new Error("CLIENT_URL must be a valid absolute URL.");
  }

  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error("CLIENT_URL must use HTTPS in production.");
  }

  return url.origin;
};

export const getAuthCookieOptions = () => {
  const sameSite = (process.env.ADMIN_COOKIE_SAME_SITE || "strict").toLowerCase();
  if (!["strict", "lax", "none"].includes(sameSite)) {
    throw new Error(
      "ADMIN_COOKIE_SAME_SITE must be strict, lax, or none.",
    );
  }

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || sameSite === "none",
    sameSite,
    path: "/",
  };
};

export const validateAuthConfig = () => {
  getJwtSecret();
  getClientOrigin();
  getAuthCookieOptions();
};
