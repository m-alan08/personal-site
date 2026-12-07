import { readFile } from "node:fs/promises";

const domain = process.env.LIVE_DOMAIN || "alanmozhoor.com";
const origin = `https://${domain}`;
const oldOrigin = "https://m-alan08.github.io/personal-site";
const results = [];

const record = (ok, name, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
};

const attempt = async (name, check) => {
  try {
    await check();
  } catch (error) {
    record(false, name, error.cause?.code || error.message);
  }
};

const get = (url, redirect = "follow") =>
  globalThis.fetch(url, {
    redirect,
    headers: { "user-agent": "alanmozhoor-smoke-test" },
    signal: globalThis.AbortSignal.timeout(20000),
  });

const expectRedirect = (from, ...allowed) =>
  attempt(`redirect ${from}`, async () => {
    const response = await get(from, "manual");
    const location = response.headers.get("location");
    const target = location ? new URL(location, from).href : "none";
    const ok = allowed.includes(target);
    record(
      [301, 302, 307, 308].includes(response.status) && ok,
      `redirect ${from}`,
      `${response.status} to ${target}${ok ? "" : `, expected ${allowed.join(" or ")}`}`,
    );
  });

const metaContent = (html, key) =>
  html.match(
    new RegExp(`<meta[^>]+(?:property|name)="${key}"[^>]+content="([^"]+)"`),
  )?.[1] ??
  html.match(
    new RegExp(`<meta[^>]+content="([^"]+)"[^>]+(?:property|name)="${key}"`),
  )?.[1];

const slugs = [
  ...(
    await readFile(new URL("../src/data/projects.ts", import.meta.url), "utf8")
  ).matchAll(/^ {4}slug: "([^"]+)"/gm),
].map((match) => match[1]);

const pages = [
  "/",
  "/projects/",
  "/writing/",
  ...slugs.map((slug) => `/projects/${slug}/`),
];
const shareImages = new Set();

console.log(`Checking ${origin} (${pages.length} pages)\n`);

for (const path of pages) {
  const url = `${origin}${path}`;
  await attempt(`page ${path}`, async () => {
    const response = await get(url);
    const html = await response.text();
    const canonical = html.match(
      /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/,
    )?.[1];
    const image = metaContent(html, "og:image");
    const twitter = metaContent(html, "twitter:image");
    const links = [canonical, image, twitter, metaContent(html, "og:url")];
    const problems = [];
    if (response.status !== 200) problems.push(`status ${response.status}`);
    if (response.url !== url) problems.push(`ended at ${response.url}`);
    if (canonical !== url) problems.push(`canonical ${canonical}`);
    if (links.some((link) => !link || !link.startsWith(`${origin}/`)))
      problems.push(`share links ${links.join(", ")}`);
    if (html.includes("github.io/personal-site"))
      problems.push("page mentions the old address");
    if (image) shareImages.add(image);
    record(
      problems.length === 0,
      `page ${path}`,
      problems.join("; ") ||
        "200 over https, canonical and share links on the domain",
    );
  });
}

for (const image of shareImages)
  await attempt(`share image ${image}`, async () => {
    const response = await get(image);
    const type = response.headers.get("content-type") || "";
    await response.arrayBuffer();
    record(
      response.status === 200 &&
        type.startsWith("image/png") &&
        !image.includes("github.io"),
      `share image ${new URL(image).pathname}`,
      `${response.status} ${type}`,
    );
  });

await attempt("resume", async () => {
  const response = await get(`${origin}/resume.pdf`);
  const type = response.headers.get("content-type") || "";
  const size = (await response.arrayBuffer()).byteLength;
  record(
    response.status === 200 && type.includes("pdf"),
    "resume /resume.pdf",
    `${response.status} ${type} ${size} bytes`,
  );
});

await attempt("robots.txt", async () => {
  const response = await get(`${origin}/robots.txt`);
  const text = await response.text();
  const sitemapLine = text.match(/^Sitemap: (.+)$/m)?.[1];
  record(
    response.status === 200 &&
      sitemapLine === `${origin}/sitemap.xml` &&
      !text.includes("github.io"),
    "robots.txt",
    `${response.status}, Sitemap: ${sitemapLine}`,
  );
});

await attempt("sitemap.xml", async () => {
  const response = await get(`${origin}/sitemap.xml`);
  const text = await response.text();
  const locations = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  const outside = locations.filter(
    (location) => !location.startsWith(`${origin}/`),
  );
  const missing = slugs.filter(
    (slug) => !locations.includes(`${origin}/projects/${slug}/`),
  );
  record(
    response.status === 200 &&
      locations.length > 0 &&
      outside.length === 0 &&
      missing.length === 0 &&
      !text.includes("github.io"),
    "sitemap.xml",
    `${response.status}, ${locations.length} addresses${outside.length ? `, off the domain: ${outside.join(", ")}` : ""}${missing.length ? `, missing: ${missing.join(", ")}` : ""}`,
  );
});

await expectRedirect(`https://www.${domain}/`, `${origin}/`);
await expectRedirect(`http://${domain}/`, `${origin}/`);
await expectRedirect(
  `http://www.${domain}/`,
  `${origin}/`,
  `http://${domain}/`,
  `https://www.${domain}/`,
);
await expectRedirect(`${oldOrigin}/`, `${origin}/`);
await expectRedirect(
  `${oldOrigin}/projects/quantrl-fetch/`,
  `${origin}/projects/quantrl-fetch/`,
);

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
