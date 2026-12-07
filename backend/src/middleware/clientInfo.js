import UAParser from "ua-parser-js";

const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const clientInfo = (req, res, next) => {
  const h = req.headers;

  const ipAddress = h["cf-connecting-ip"] || req.ip || "Unknown";

  const location = {
    country: h["cf-ipcountry"] || "Unknown",
    region: h["cf-region"] ? safeDecode(h["cf-region"]) : "Unknown",
    city: h["cf-ipcity"] ? safeDecode(h["cf-ipcity"]) : "Unknown",
    timezone: h["cf-timezone"] || "Unknown",
  };

  const userAgent = req.get("user-agent") || "Unknown";
  const ua = new UAParser(userAgent).getResult();

  req.clientInfo = {
    ipAddress,
    location,
    locationText:
      [location.city, location.region, location.country]
        .filter((v) => v && v !== "Unknown")
        .join(", ") || "Unknown location",
    userAgent,
    browser: ua.browser.name
      ? `${ua.browser.name} ${ua.browser.major || ""}`.trim()
      : "Unknown browser",
    os: ua.os.name || "Unknown OS",
  };

  next();
};