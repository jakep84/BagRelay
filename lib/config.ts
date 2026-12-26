export const brand = "BagRelay";
export const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const indexable = process.env.SITE_INDEXABLE === "true" && /^https:\/\//.test(siteUrl);
export const bookingsEnabled = process.env.BOOKINGS_ENABLED === "true";
export const paymentsEnabled = process.env.PAYMENTS_ENABLED === "true";
