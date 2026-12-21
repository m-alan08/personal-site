import { siteBase } from "./hosting";

const home = `${siteBase.replace(/\/$/, "")}/`;

export const legacyRedirects = Object.fromEntries(
  (["about", "contact"] as const).map((page) => [
    `/${page}`,
    `${home}#${page}`,
  ]),
);
