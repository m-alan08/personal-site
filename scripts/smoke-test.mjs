import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { browserOptions, serveBuild } from "./test-server.mjs";
import { bitWidths, datasets, methods } from "../src/data/explorerData.ts";
import { chartY } from "../src/components/explorer/chart.ts";
import { plannerCopy } from "../src/content/planner.ts";
import { playgroundCopy } from "../src/content/playground.ts";
import { readFile } from "node:fs/promises";

const navigationPaths = ["", "projects/", "writing/"];
const removedSelectors = [
  "section#about",
  "section#projects",
  "section#writing",
  "section#exploring",
  "section#explorer",
  "section#contact",
  "section#live-policy",
  "[data-playground]",
  "[data-project-entry]",
  'main a[href*="/projects/"] img',
];
const anchorTargets = {
  about: "experience",
  experience: "experience",
  contact: "contact",
};
const movedAnchors = {
  playground: "projects/live-arm-policy/",
  "live-policy": "projects/live-arm-policy/",
  projects: "projects/",
  writing: "writing/",
  exploring: "writing/",
  research: "writing/",
};
const legacyRedirects = {
  about: "about",
  contact: "contact",
};
function measured(task, method, bits) {
  return datasets.find((set) => set.task === task)?.results[method]?.[bits];
}
async function openAllDetails(page) {
  await page.evaluate(() => {
    for (const details of document.querySelectorAll("main details"))
      details.open = true;
  });
}
async function testTypography(page, label, checkBody) {
  const result = await page.evaluate(() => {
    const hero = document.querySelector("main > section:first-of-type");
    const small = [];
    const body = [];
    const walker = document.createTreeWalker(
      document.body,
      window.NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent.trim();
      const element = node.parentElement;
      if (!text || !element) continue;
      if (element.closest("script, style, noscript, .sr-only")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      if (![...range.getClientRects()].some((rect) => rect.width > 0)) continue;
      const style = getComputedStyle(element);
      let size = parseFloat(style.fontSize);
      if (element instanceof window.SVGElement) {
        const matrix = element.getScreenCTM();
        if (matrix) size *= Math.hypot(matrix.a, matrix.b);
      }
      const sample = `"${text.slice(0, 32)}" ${size.toFixed(1)}px`;
      if (size < 12.95) small.push(sample);
      const block = element.closest("p, li");
      if (
        block &&
        !hero?.contains(block) &&
        !element.closest("header, a, button, summary, label, figure, table") &&
        style.textTransform !== "uppercase" &&
        !style.fontFamily.includes("Mono") &&
        size < 16.95
      )
        body.push(sample);
    }
    return { small, body };
  });
  return [
    ...result.small.map((sample) => `${label}: under 13px ${sample}`),
    ...(checkBody
      ? result.body.map((sample) => `${label}: body under 17px ${sample}`)
      : []),
  ];
}
async function testExplorer(page) {
  const explorer = page.locator("[data-explorer]");
  assert.equal(await explorer.count(), 1, "explorer: panel");
  const ui = explorer.locator("[data-explorer-ui]");
  const tables = explorer.locator("[data-explorer-static] table");
  assert.equal(await tables.count(), datasets.length, "explorer: tables");
  for (let index = 0; index < datasets.length; index += 1) {
    assert.equal(
      await tables.nth(index).locator("tbody tr").count(),
      bitWidths.length,
      `explorer: ${datasets[index].task} table rows`,
    );
  }
  const cells = await explorer
    .locator("td[data-value]")
    .evaluateAll((elements) =>
      elements.map((element) => ({
        ...element.dataset,
        text: element.textContent.replace(/\s+/g, " ").trim(),
      })),
    );
  assert.equal(
    cells.length,
    datasets.length * methods.length * bitWidths.length,
  );
  for (const cell of cells) {
    const expected = measured(cell.task, cell.method, cell.bits);
    assert.notEqual(expected, undefined, `explorer: table cell ${cell.bits}`);
    assert.equal(cell.value, expected ? String(expected[0]) : "");
    if (expected)
      assert.equal(
        cell.text,
        `${expected[0].toFixed(1)} (${expected[1]} to ${expected[2]})`,
        "explorer: cell reads mean (low to high)",
      );
  }
  await ui.waitFor({ state: "attached" });
  await page.waitForFunction(
    () => !document.querySelector("[data-explorer-ui]").hidden,
    null,
    { timeout: 5000 },
  );
  const points = await explorer
    .locator("[data-point]")
    .evaluateAll((elements) =>
      elements.map((element) => ({
        ...element.dataset,
        cy: Number(element.getAttribute("cy")),
      })),
    );
  const expectedPoints = datasets.flatMap((set) =>
    methods.flatMap((method) =>
      bitWidths.filter((bits) => set.results[method.id][bits] !== null),
    ),
  );
  assert.equal(points.length, expectedPoints.length, "explorer: plotted count");
  for (const point of points) {
    const expected = measured(point.task, point.method, point.bits);
    assert.ok(expected, `explorer: plotted ${point.task} ${point.bits}`);
    assert.equal(Number(point.value), expected[0], "explorer: plotted value");
    assert.ok(Math.abs(point.cy - chartY(expected[0])) < 0.01);
  }
  const details = explorer.locator("xpath=ancestor::details[1]");
  await details.locator("summary").click();
  await ui.waitFor({ state: "visible" });
  const value = explorer.locator("[data-explorer-value]");
  const status = explorer.locator("[data-explorer-status]");
  async function expectShown(task, method, bits) {
    const expected = measured(task, method, bits);
    const text = expected ? `${expected[0].toFixed(1)}%` : "Not measured";
    assert.equal(
      await value.textContent(),
      text,
      `explorer: ${task} ${method} ${bits}`,
    );
    assert.ok(
      (await status.textContent()).includes(text),
      "explorer: live status",
    );
  }
  assert.equal(await status.getAttribute("aria-live"), "polite");
  await expectShown("fetch-push", "qat-scratch", "5");
  await explorer.locator('input[type="range"]').focus();
  await page.keyboard.press("ArrowRight");
  await expectShown("fetch-push", "qat-scratch", "4");
  await explorer.locator('input[name="explorer-method"]:checked').focus();
  await page.keyboard.press("ArrowLeft");
  await expectShown("fetch-push", "qat-finetune", "4");
  const outline = await explorer
    .locator('input[name="explorer-method"]:checked')
    .evaluate((input) => getComputedStyle(input.closest("label")).outlineStyle);
  assert.notEqual(outline, "none", "explorer: visible focus");
  await explorer.locator('input[name="explorer-task"]:checked').focus();
  await page.keyboard.press("ArrowLeft");
  await expectShown("fetch-reach", "qat-finetune", "4");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("End");
  await expectShown("fetch-reach", "qat-finetune", "2");
  await details.locator("summary").click();
  console.log(
    `PASS explorer: ${cells.length} table cells read "mean (low to high)" and ${points.length} plotted points match explorerData.ts, keyboard updates the value`,
  );
}
async function testToggles(page, label) {
  const toggles = page.locator("main details");
  const count = await toggles.count();
  assert.ok(count > 0, `${label}: toggles`);
  for (let index = 0; index < count; index += 1) {
    const toggle = toggles.nth(index);
    assert.equal(
      await toggle.evaluate((details) => details.open),
      false,
      `${label}: toggle ${index} closed by default`,
    );
    const summary = toggle.locator(":scope > summary");
    assert.match(
      (await summary.textContent()).trim(),
      /\S/,
      `${label}: toggle ${index} summary`,
    );
    await summary.scrollIntoViewIfNeeded();
    await summary.click();
    assert.equal(await toggle.evaluate((details) => details.open), true);
    const shown = toggle.locator(
      ":scope table:visible, :scope svg[role='img']:visible, :scope ol:visible, :scope [data-explorer-ui]:visible",
    );
    assert.ok(
      (await shown.count()) > 0,
      `${label}: toggle ${index} shows its chart, table or steps`,
    );
    const chart = toggle.locator(":scope [data-how-chart] svg");
    if (await chart.count())
      assert.equal(await chart.first().isVisible(), true, `${label}: chart`);
    await summary.click();
  }
  console.log(`PASS ${label}: ${count} How it works toggles closed, then open`);
}
async function testPlaygroundBenchmark(page) {
  const section = page.locator("section#demo");
  const playground = section.locator("[data-playground]");
  assert.equal(await playground.count(), 1);
  const weights = [];
  page.on("request", (request) => {
    if (request.url().includes("/models/fetch-reach/"))
      weights.push(request.url());
  });
  const stage = section.locator("[data-playground-stage]");
  await stage.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  assert.deepEqual(weights, [], "playground: policy waits for intent");
  assert.equal(
    await playground.evaluate(
      (element) => "playgroundReady" in element.dataset,
    ),
    false,
    "playground: script waits for intent",
  );
  assert.equal(
    await section.getByText(playgroundCopy.hint).count(),
    1,
    "playground: the prompt appears once",
  );
  const box = await stage.boundingBox();
  await page.mouse.click(box.x + box.width * 0.72, box.y + box.height * 0.5);
  await page.waitForFunction(
    (text) =>
      document.querySelector("[data-playground-status]").textContent === text,
    playgroundCopy.status.reached,
    { timeout: 5000 },
  );
  const reached = await section.locator('[data-metric="steps"]').textContent();
  assert.match(reached, /^\d+ \/ 50$/, "playground: steps to reach");
  assert.ok(weights.some((url) => url.endsWith("actor-fp32.bin")));
  const target = section.locator("[data-playground-target]");
  await stage.focus();
  const before = await target.getAttribute("transform");
  await page.keyboard.press("ArrowUp");
  assert.notEqual(
    await target.getAttribute("transform"),
    before,
    "playground: keyboard moves target",
  );
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.88);
  await page.waitForFunction(
    (text) =>
      document.querySelector("[data-playground-status]").textContent === text,
    playgroundCopy.status.table,
    { timeout: 1000 },
  );
  assert.equal(
    await section.locator('[data-metric="steps"]').textContent(),
    playgroundCopy.notYet,
    "playground: table target not attempted",
  );
  const manifest = JSON.parse(
    await readFile("public/models/fetch-reach/policy.json", "utf8"),
  );
  const fp32 = manifest.variants.find((variant) => variant.id === "fp32");
  await section.locator("[data-playground-benchmark]").click();
  await page.waitForFunction(
    () => !document.querySelector("[data-playground-benchmark]").disabled,
    null,
    { timeout: 30000 },
  );
  const success = await section
    .locator('[data-benchmark-row="browser"] [data-cell="success"]')
    .textContent();
  assert.equal(
    success,
    `${Math.round(fp32.validation.surrogate.successRate * 100)}%`,
    "playground: browser benchmark matches export",
  );
  await section.locator('label:has(input[value="proportional"])').click();
  assert.equal(
    await section
      .locator("[data-playground-precision]")
      .evaluate((select) => select.disabled),
    true,
    "playground: precision off for scripted controller",
  );
  await section.locator('label:has(input[value="policy"])').click();
  console.log(
    `PASS live arm policy case study: lazy weights, keyboard target, reach in ${reached} steps, table target refused, browser benchmark ${success}`,
  );
}
async function testArmCard(page) {
  const card = page.locator(
    `article#${playgroundCopy.projectSlug} [data-playground]`,
  );
  const stage = card.locator("[data-playground-stage]");
  const status = card.locator("[data-playground-status]");
  await stage.scrollIntoViewIfNeeded();
  assert.equal(await status.textContent(), playgroundCopy.hint);
  const box = await stage.boundingBox();
  await stage.click({
    position: { x: box.width * 0.74, y: box.height * 0.7 },
  });
  await page.waitForFunction(
    (text) =>
      document.querySelector("[data-playground-status]").textContent === text,
    playgroundCopy.status.reached,
    { timeout: 5000 },
  );
  console.log("PASS projects: the arm in its card reaches a clicked target");
}
async function testPlanner(page, scope, label) {
  const stage = page.locator(`${scope} [data-planner-stage]`);
  await stage.scrollIntoViewIfNeeded();
  await page
    .locator(`${scope} [data-planner-stage][data-ready="learned"]`)
    .waitFor({ timeout: 5000 });
  const grips = await stage
    .locator("[data-target-grip], [data-box-grip]")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return Math.min(width, height);
      }),
    );
  assert.equal(grips.length, 3, `${label}: target and two blocks`);
  assert.ok(
    grips.every((size) => size >= 43.9),
    `${label}: grab areas of at least 44px on phones (${grips})`,
  );
  const target = stage.locator("[data-target]");
  const body = stage.locator("[data-body]");
  const from = {
    target: await target.getAttribute("transform"),
    body: await body.getAttribute("transform"),
  };
  await page.waitForTimeout(500);
  assert.equal(
    await body.getAttribute("transform"),
    from.body,
    `${label}: the robot waits under reduced motion`,
  );
  await stage.focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(
    ([selector, before]) => {
      const root = document.querySelector(selector);
      const moved = (part) =>
        root.querySelector(`[data-${part}]`).getAttribute("transform") !==
        before[part];
      return moved("target") && moved("body");
    },
    [`${scope} [data-planner-stage]`, from],
    { timeout: 5000 },
  );
  console.log(
    `PASS ${label}: the block robot loads, waits, then follows the keyboard`,
  );
}
async function testHomeFitsWindow(browser, url) {
  for (const [width, height] of [
    [1024, 690],
    [1280, 600],
    [1440, 789],
    [1920, 950],
  ]) {
    const label = `home at ${width} by ${height}`;
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press("End");
    await page.waitForTimeout(300);
    const { scrolled, pageHeight, quoteBottom } = await page.evaluate(() => ({
      scrolled: window.scrollY,
      pageHeight: document.documentElement.scrollHeight,
      quoteBottom: document
        .querySelector("footer blockquote")
        .getBoundingClientRect().bottom,
    }));
    assert.equal(scrolled, 0, `${label}: does not scroll`);
    assert.ok(pageHeight <= height, `${label}: fits (${pageHeight})`);
    assert.ok(quoteBottom <= height, `${label}: quote shows (${quoteBottom})`);
    await page.close();
  }
  console.log("PASS home: fits a computer window with nothing to scroll");
}
async function testHomeFadesIn(browser, url) {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await browser.newPage({ reducedMotion });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1100);
    const blocks = await page.evaluate(() =>
      ["#intro-heading", "footer blockquote p"].map((selector) => {
        const style = getComputedStyle(
          document.querySelector(selector).parentElement,
        );
        return { name: style.animationName, opacity: style.opacity };
      }),
    );
    const name = reducedMotion === "reduce" ? "none" : "arrive";
    assert.deepEqual(
      blocks,
      [
        { name, opacity: "1" },
        { name, opacity: "1" },
      ],
      `home: text fades in and ends solid (${reducedMotion})`,
    );
    await page.close();
  }
  console.log("PASS home: text fades in, and not under reduced motion");
}
async function testTouchDrags(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 800 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const touch = (type, touchPoints) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  await page.goto(url, { waitUntil: "networkidle" });
  const demos = [
    {
      label: "arm target",
      stage: page.locator("[data-playground-stage]"),
      grip: "[data-playground-handle]",
      ready: "[data-playground-ready] [data-playground-stage]",
    },
    {
      label: "block",
      stage: page.locator("article [data-planner-stage]"),
      grip: "[data-box-grip] >> nth=1",
      ready: "article [data-planner-stage][data-ready]",
    },
  ];
  for (const { label, stage, grip, ready } of demos) {
    await stage.evaluate((element) =>
      element.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    if (label === "arm target") await stage.tap();
    await page.locator(ready).waitFor({ timeout: 5000 });
    await page.waitForTimeout(500);
    const scroll = await page.evaluate(() => window.scrollY);
    const from = await stage.locator(grip).boundingBox();
    const x = from.x + from.width / 2;
    const y = from.y + from.height / 2;
    await touch("touchStart", [{ x, y }]);
    for (let moved = 5; moved <= 40; moved += 5) {
      await touch("touchMove", [{ x, y: y - moved }]);
      await page.waitForTimeout(16);
    }
    await touch("touchEnd", []);
    await page.waitForTimeout(100);
    const to = await stage.locator(grip).boundingBox();
    assert.equal(
      await page.evaluate(() => window.scrollY),
      scroll,
      `${label}: a touch drag does not scroll the page`,
    );
    assert.ok(
      Math.abs(from.y - to.y - 40) < 2,
      `${label}: follows the finger for 40px (${from.y - to.y})`,
    );
  }
  await context.close();
  console.log("PASS touch: the arm target and a block follow a finger");
}
async function testHomeStructure(page) {
  assert.deepEqual(
    await page
      .locator("main > section")
      .evaluateAll((sections) =>
        sections.map((section) => section.getAttribute("aria-labelledby")),
      ),
    ["intro-heading"],
    "home: the intro is the only section",
  );
  for (const selector of removedSelectors)
    assert.equal(await page.locator(selector).count(), 0, `home: ${selector}`);
  assert.equal(
    await page
      .locator("section[aria-labelledby='intro-heading'] #contact")
      .count(),
    1,
    "home: contact lands on the intro",
  );
  const emails = await page
    .locator('footer a[href^="mailto:"]')
    .evaluateAll((links) => links.map((link) => link.href));
  assert.deepEqual(
    emails,
    ["mailto:amozhoor7@gatech.edu"],
    "footer: personal and Georgia Tech email",
  );
  for (const name of ["GitHub", "X", "LinkedIn", "Email"])
    assert.equal(
      await page
        .locator(`a[aria-label="${name}"]`)
        .filter({ visible: true })
        .count(),
      1,
      `icons: one visible ${name} link`,
    );
  assert.equal(
    await page.locator("footer").getByRole("link").count(),
    0,
    "footer: no links on screen",
  );
  await page.emulateMedia({ media: "print" });
  assert.ok(
    await page.locator('footer a[href^="mailto:"]').first().isVisible(),
    "print: the footer email still prints",
  );
  for (const name of ["GitHub", "X", "LinkedIn", "Email"])
    assert.equal(
      await page.locator("footer").getByRole("link", { name }).count(),
      1,
      `printed footer: ${name}`,
    );
  await page.emulateMedia({ media: "screen" });
  console.log("PASS home: only the intro, contact in the intro");
}
async function testContours(browser, url) {
  const moved = {};
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const page = await browser.newPage({ reducedMotion });
    await page.goto(url, { waitUntil: "networkidle" });
    const canvas = page.locator("canvas[data-contours][data-ready]");
    await canvas.waitFor();
    const pixels = () => canvas.evaluate((element) => element.toDataURL());
    const before = await pixels();
    await page.waitForTimeout(1000);
    moved[reducedMotion] = before !== (await pixels());
    const [covered, whole] = await canvas.evaluate((element) => {
      const root = document.documentElement;
      return [
        [element.clientWidth, element.clientHeight],
        [root.scrollWidth, root.scrollHeight],
      ];
    });
    assert.deepEqual(covered, whole, "contours: lines cover the home page");
    await page.close();
  }
  assert.deepEqual(
    moved,
    { reduce: false, "no-preference": true },
    "contours: lines move, and hold still under reduced motion",
  );
  console.log(
    "PASS contours: lines cover the home page and move, still under reduced motion",
  );
}
const server = await serveBuild();
const browser = await chromium.launch(browserOptions());
const errors = [];
const home = server.paths[0];
const projectsPage = `${home}projects/`;
const caseStudies = server.paths.filter((path) =>
  /\/projects\/[^/]+\/$/.test(path),
);
function watch(page, path) {
  page.on("pageerror", (error) => errors.push(`${path}: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${path}: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${path}: HTTP ${response.status()} ${response.url()}`);
  });
}
try {
  assert.ok(server.paths.includes(projectsPage), "sitemap: /projects/");
  await testContours(browser, `${server.origin}${home}`);
  await testHomeFitsWindow(browser, `${server.origin}${home}`);
  await testHomeFadesIn(browser, `${server.origin}${home}`);
  await testTouchDrags(browser, `${server.origin}${projectsPage}`);
  for (const path of server.paths) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    watch(page, path);
    const response = await page.goto(`${server.origin}${path}`, {
      waitUntil: "networkidle",
    });
    assert.equal(response.status(), 200, `${path}: loads`);
    assert.equal(await page.locator("h1").count(), 1, `${path}: one h1`);
    assert.equal(await page.locator("dialog").count(), 0, `${path}: dialogs`);
    const navigation = page.getByRole("navigation", { name: "Main" });
    const menuToggle = navigation.locator("summary");
    assert.ok(await menuToggle.count(), `${path}: menu disclosure`);
    await menuToggle.click();
    const navLinks = navigation.locator("details ul").first().getByRole("link");
    assert.deepEqual(
      await navLinks.evaluateAll((links) =>
        links.map((link) => new URL(link.href).pathname),
      ),
      navigationPaths.map((page) => `${home}${page}`),
      `${path}: navigation`,
    );
    const current = await navLinks.evaluateAll((links) =>
      links
        .filter((link) => link.getAttribute("aria-current") === "page")
        .map((link) => new URL(link.href).pathname),
    );
    const expectedCurrent = path.startsWith(`${home}projects/`)
      ? `${home}projects/`
      : path === `${home}writing/`
        ? `${home}writing/`
        : path === home
          ? home
          : undefined;
    assert.deepEqual(
      current,
      expectedCurrent ? [expectedCurrent] : [],
      `${path}: active navigation`,
    );
    assert.equal(
      await navigation.locator("details .tabular-nums").count(),
      0,
      `${path}: no numbers in the menu`,
    );
    for (const name of ["GitHub", "LinkedIn", "X", "Email"])
      assert.ok(
        await navigation
          .locator("details")
          .getByRole("link", { name, exact: true })
          .isVisible(),
        `${path}: ${name} in the menu`,
      );
    await menuToggle.click();
    if (path === home) {
      await testHomeStructure(page);
      assert.equal(
        await page.locator("main details").count(),
        0,
        "home: no toggles",
      );
      await menuToggle.click();
      await navLinks.nth(1).click();
      await page.waitForURL((url) => url.pathname === projectsPage);
    }
    if (path === `${projectsPage}${playgroundCopy.projectSlug}/`) {
      await testPlaygroundBenchmark(page);
    }
    if (path === `${projectsPage}${plannerCopy.projectSlug}/`)
      await testPlanner(page, "section#demo", "block case study");
    if (path === projectsPage) {
      const entries = await page
        .locator("article[data-project-entry]")
        .evaluateAll((elements) => elements.map((element) => element.id));
      assert.deepEqual(
        [...entries].sort(),
        caseStudies.map((study) => study.split("/").at(-2)).sort(),
        "projects: every project has a row",
      );
      for (const id of entries) {
        const row = page.locator(`article#${id}`);
        assert.equal(await row.locator("h3").count(), 1, `projects: ${id} h3`);
        assert.ok(
          (await row.locator('a[href*="/projects/"]').count()) > 0,
          `projects: ${id} case study link`,
        );
      }
      assert.deepEqual(
        await page
          .locator("[data-project-group]")
          .evaluateAll((groups) =>
            groups.map((group) => group.dataset.projectGroup),
          ),
        ["robotics", "in-progress", "builds"],
        "projects: three groups",
      );
      assert.equal(
        entries[0],
        "failure-aware-robot-control",
        "projects: Failure-Aware Robot Control first",
      );
      await testArmCard(page);
      await testPlanner(
        page,
        `article#${plannerCopy.projectSlug}`,
        "projects card",
      );
      await testToggles(page, "projects");
      await testExplorer(page);
      console.log(`PASS ${path}: ${entries.length} projects listed`);
    }
    await page.close();
    console.log(`PASS ${path}: load, one h1, navigation, no errors`);
  }
  const typeFailures = [];
  for (const width of [390, 1440]) {
    for (const path of server.paths) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        colorScheme: "dark",
        reducedMotion: "reduce",
      });
      await page.goto(`${server.origin}${path}`, { waitUntil: "networkidle" });
      await openAllDetails(page);
      typeFailures.push(
        ...(await testTypography(
          page,
          `${path} at ${width}px`,
          path === home || path === projectsPage || path === `${home}writing/`,
        )),
      );
      await page.close();
    }
  }
  assert.deepEqual([...new Set(typeFailures)], [], "type sizes");
  console.log(
    "PASS type: no text under 13px on any page, body copy on home and /projects/ at least 17px",
  );
  for (const [legacy, id] of Object.entries(legacyRedirects)) {
    const path = `${home}${legacy}/`;
    const page = await browser.newPage();
    page.on("pageerror", (error) => errors.push(`${path}: ${error.message}`));
    const response = await page.goto(`${server.origin}${path}`);
    assert.equal(response.status(), 200, `${path}: loads`);
    await page.waitForURL(
      (url) => url.pathname === home && url.hash === `#${id}`,
    );
    await page.close();
    console.log(`PASS ${path}: redirects to #${id}`);
  }
  for (const [anchor, target] of Object.entries(anchorTargets)) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 800 },
      reducedMotion: "reduce",
    });
    watch(page, `${home}#${anchor}`);
    await page.goto(`${server.origin}${home}#${anchor}`, {
      waitUntil: "networkidle",
    });
    const position = await page.evaluate((id) => {
      const element = document.getElementById(id);
      const box = element.getBoundingClientRect();
      const root = document.documentElement;
      return {
        top: box.top,
        atPageEnd:
          root.scrollTop + root.clientHeight >= root.scrollHeight - 1 &&
          box.top < root.clientHeight / 2,
      };
    }, target);
    const landed =
      position.top >= -1 && (position.top < 120 || position.atPageEnd);
    assert.ok(landed, `#${anchor} lands on #${target} (${position.top})`);
    await page.close();
    console.log(`PASS ${home}#${anchor}: lands on #${target}`);
  }
  for (const [anchor, target] of Object.entries(movedAnchors)) {
    const page = await browser.newPage();
    watch(page, `${home}#${anchor}`);
    await page.goto(`${server.origin}${home}#${anchor}`);
    await page.waitForURL((url) => url.pathname === `${home}${target}`);
    await page.close();
    console.log(`PASS ${home}#${anchor}: moves to ${home}${target}`);
  }
  assert.deepEqual(errors, []);
  console.log(
    `Smoke tests passed: ${server.paths.length} pages, ${Object.keys(legacyRedirects).length} redirects, ${Object.keys(anchorTargets).length} anchors.`,
  );
} finally {
  await browser.close();
  await server.close();
}
