import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { browserOptions, serveBuild } from "./test-server.mjs";

const failures = [];
function fail(message) {
  failures.push(message);
}

async function filesUnder(directory, extensions) {
  const entries = await readdir(directory, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory())
      found.push(...(await filesUnder(path, extensions)));
    else if (extensions.some((extension) => entry.name.endsWith(extension)))
      found.push(path);
  }
  return found;
}

function lineOf(text, index) {
  return text.slice(0, index).split("\n").length;
}

async function checkDashes() {
  const files = [
    ...(await filesUnder("src", [".ts", ".astro", ".css", ".mjs", ".md"])),
    ...(await filesUnder("docs", [".md"])),
  ];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/[\u2013\u2014]/g)) {
      const name = match[0] === "\u2014" ? "an em dash" : "an en dash";
      fail(
        `${file} line ${lineOf(text, match.index)} contains ${name}. Use a comma, period, colon or parentheses instead.`,
      );
    }
  }
}

const commentPatterns = [
  { pattern: /^\s*\/\//m, kind: "a line comment" },
  { pattern: /(^|[\s;{}(,])\/\*/m, kind: "a block comment" },
  { pattern: new RegExp("<" + "!--"), kind: "an HTML comment" },
];

async function checkComments() {
  const files = [
    ...(await filesUnder("src", [".ts", ".astro", ".css", ".mjs", ".js"])),
    ...(await filesUnder("scripts", [".mjs"])),
    "astro.config.mjs",
    "prettier.config.mjs",
    "tailwind.config.mjs",
    "eslint.config.mjs",
  ];
  for (const file of files) {
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch {
      continue;
    }
    for (const { pattern, kind } of commentPatterns) {
      const global = new RegExp(pattern.source, `${pattern.flags}g`);
      for (const match of text.matchAll(global)) {
        fail(
          `${file} line ${lineOf(text, match.index + match[0].length - 1)} has ${kind}. This repository does not allow code comments; express the intent in names instead.`,
        );
      }
    }
  }
}

async function checkExternalLinks() {
  const files = [
    ...(await filesUnder("src/data", [".ts"])),
    ...(await filesUnder("src/content", [".ts"])),
  ];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/["'`](https?:\/\/[^"'`]*)["'`]/g)) {
      const value = match[1];
      if (value.includes("${")) continue;
      const where = `${file} line ${lineOf(text, match.index)}`;
      let url;
      try {
        url = new URL(value);
      } catch {
        fail(`${where} has a link that is not a valid URL: ${value}`);
        continue;
      }
      if (url.protocol !== "https:")
        fail(`${where} links to ${value} over plain http. Use https.`);
      if (/\s/.test(value))
        fail(`${where} has a link with a space in it: ${value}`);
      if (!url.hostname.includes("."))
        fail(`${where} has a link without a real domain: ${value}`);
      if (/[.,;:)]$/.test(value))
        fail(
          `${where} has a link ending in punctuation, which is probably a typo: ${value}`,
        );
      if (
        url.hostname === "github.com" &&
        url.pathname.split("/").filter(Boolean).length === 0
      )
        fail(
          `${where} links to the GitHub home page instead of a profile or repository: ${value}`,
        );
    }
  }
}

async function checkNewTabLinks() {
  for (const file of await filesUnder("dist", [".html"])) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/<a\b[^>]*>/g)) {
      const tag = match[0];
      const href = tag.match(/href="(https?:[^"]*|[^"]*\.pdf)"/)?.[1];
      if (!href) continue;
      if (
        !/target="_blank"/.test(tag) ||
        !/rel="noopener noreferrer"/.test(tag)
      )
        fail(
          `${file} links to ${href} without opening a new tab. Use newTabAttrs from src/data/links.ts.`,
        );
    }
  }
}

async function checkHeroAndAnchors() {
  const server = await serveBuild();
  const browser = await chromium.launch(browserOptions());
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.goto(`${server.origin}${server.paths[0]}`, {
      waitUntil: "load",
    });
    const hero = await page.evaluate(() => {
      const section = document.querySelector(
        "section[aria-labelledby='intro-heading']",
      );
      if (!section) return { missing: true };
      const heading = section.querySelector("h1");
      const portrait = section.querySelector("img");
      const intro = section.querySelector("h1 ~ * p");
      const nav = [...document.querySelectorAll("header nav ul a")].filter(
        (link) => link.getBoundingClientRect().width > 0,
      );
      const navLeft = nav[0]?.getBoundingClientRect().left ?? 0;
      const navRight = nav.at(-1)?.getBoundingClientRect().right ?? 0;
      const portraitBox = portrait?.getBoundingClientRect();
      return {
        missing: false,
        heading: heading?.textContent.trim() ?? "",
        textBlocks: section.querySelectorAll("h1 ~ p, h1 ~ * p").length,
        buttons: section.querySelectorAll("a[href]").length,
        portrait: portrait
          ? {
              alt: portrait.alt,
              loaded: portrait.complete && portrait.naturalWidth > 0,
              left: portraitBox.left,
            }
          : null,
        introWidth: intro?.getBoundingClientRect().width ?? 0,
        introRight: intro?.getBoundingClientRect().right ?? 0,
        navOffset: Math.abs((navLeft + navRight) / 2 - window.innerWidth / 2),
      };
    });
    if (hero.missing) {
      fail(
        "The hero section (labelled by the intro heading) is missing from the home page.",
      );
    } else {
      if (!hero.heading) fail("The hero has no visible name heading.");
      if (hero.textBlocks < 2)
        fail(
          "The hero lost its headline or intro text; expected at least two paragraphs after the name.",
        );
      if (hero.buttons < 1)
        fail(
          "The hero has no links; the GitHub, X, LinkedIn and Email buttons are missing.",
        );
      if (!hero.portrait) fail("The hero portrait image is missing.");
      else {
        if (!hero.portrait.alt) fail("The hero portrait has no alt text.");
        if (!hero.portrait.loaded)
          fail("The hero portrait image did not load.");
        if (hero.portrait.left < hero.introRight)
          fail(
            "The hero portrait no longer sits to the right of the intro text at 1440px.",
          );
      }
      if (hero.introWidth < 640)
        fail(
          `The hero intro column is ${Math.round(hero.introWidth)}px wide at 1440px; it should use the available width (at least 640px).`,
        );
      if (hero.navOffset > 2)
        fail(
          `The header navigation is ${Math.round(hero.navOffset)}px off the viewport center at 1440px.`,
        );
    }

    for (const path of server.paths.slice(0, 2)) {
      await page.goto(`${server.origin}${path}`, { waitUntil: "load" });
      const navTargets = await page.evaluate(() =>
        [...document.querySelectorAll("header nav a[href]")]
          .filter((link) => link.origin === document.location.origin)
          .map((link) => link.getAttribute("href")),
      );
      if (navTargets.length === 0)
        fail(`The header on ${path} has no navigation links.`);
      for (const href of new Set(navTargets)) {
        const target = new URL(href, `${server.origin}${path}`);
        const targetPage = await browser.newPage();
        const response = await targetPage.goto(target.href, {
          waitUntil: "load",
        });
        if (response?.status() !== 200)
          fail(`The header link "${href}" on ${path} does not load a page.`);
        await targetPage.close();
      }
    }
    await page.goto(`${server.origin}${server.paths[0]}`, {
      waitUntil: "load",
    });
    for (const id of [
      "about",
      "projects",
      "exploring",
      "research",
      "writing",
      "experience",
      "live-policy",
      "contact",
    ]) {
      const exists = await page.evaluate(
        (anchor) => Boolean(document.getElementById(anchor)),
        id,
      );
      if (!exists)
        fail(
          `The home page anchor #${id} is gone. Old links to it would now land at the top of the page.`,
        );
    }
    await page.close();
  } finally {
    await browser.close();
    await server.close();
  }
}

await checkDashes();
await checkComments();
await checkExternalLinks();
await checkNewTabLinks();
await checkHeroAndAnchors();

if (failures.length) {
  console.error(`Guard tests failed (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log(
  "Guard tests passed: no em or en dashes in src or docs, no code comments, external links well formed, external links opening in a new tab, hero intro column wide with the portrait beside it and the navigation centered at 1440px, and every navigation link and legacy home anchor resolves.",
);
