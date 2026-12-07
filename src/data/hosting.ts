import process from "node:process";

export const siteOrigin = process.env.SITE_URL || "https://alanmozhoor.com";
export const siteBase = process.env.SITE_BASE ?? "/";
