import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/admin.js";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_MS,
  getAuthCookieOptions,
  getJwtSecret,
} from "../config/auth.js";

const dummyPasswordHash = bcrypt.hash(
  "invalid-admin-login-placeholder",
  12,
);

const invalidCredentials = (res) =>
  res.status(401).json({
    success: false,
    message: "Email or password is incorrect",
  });

export const loginAdmin = async (req, res) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    return invalidCredentials(res);
  }

  try {
    const admin = await Admin.findOne({ email }).select("+passwordHash");
    const storedHash = admin?.passwordHash || (await dummyPasswordHash);
    const passwordMatches = await bcrypt.compare(password, storedHash);
    if (!admin || !passwordMatches) {
      return invalidCredentials(res);
    }

    const token = jwt.sign(
      {
        sub: admin._id.toString(),
        sv: admin.sessionVersion,
      },
      getJwtSecret(),
      {
        algorithm: "HS256",
        expiresIn: "8h",
        issuer: "zyora-api",
        audience: "zyora-admin",
      },
    );

    res.cookie(ADMIN_SESSION_COOKIE, token, {
      ...getAuthCookieOptions(),
      maxAge: ADMIN_SESSION_DURATION_MS,
    });

    return res.status(200).json({
      success: true,
      data: { email: admin.email },
    });
  } catch (error) {
    console.error("Admin login failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to sign in",
    });
  }
};

export const getAdminSession = (req, res) =>
  res.status(200).json({
    success: true,
    data: { email: req.admin.email },
  });

export const logoutAdmin = async (req, res) => {
  try {
    await Admin.updateOne(
      { _id: req.admin.id },
      { $inc: { sessionVersion: 1 } },
    );
    res.clearCookie(ADMIN_SESSION_COOKIE, getAuthCookieOptions());
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Admin logout failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to sign out",
    });
  }
};
