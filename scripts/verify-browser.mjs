// Exercise the production static artifact. Install Chromium once with npx playwright install chromium; optionally set NARI_BROWSER_PATH.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import pages from "../src/data/projectPages.json" with { type: "json" };
import { startBrowserPreview } from "./browser-preview.mjs";
const preview = await startBrowserPreview();
const browser = await chromium
  .launch({
    executablePath: process.env.NARI_BROWSER_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  })
  .catch(async (error) => {
    await preview.close();
    throw error;
  });
const log = [];

// A local illustration is also the pre-hydration state. Wait for the visible
// island to mount before deciding that a blocked thumbnail has recovered.
async function settleBlockedClips(page) {
  for (const card of await page.locator(".media-card").all()) {
    await card.scrollIntoViewIfNeeded();
    await page.waitForFunction((element) =>
      !element.closest("astro-island[ssr]") &&
      !element.querySelector('.media-card__image img[src^="https://i.ytimg.com"]') &&
      element.querySelector('.media-card__image img[src^="/media/responsive/"]')?.naturalWidth > 0,
      await card.elementHandle(),
    );
  }
}

// Every route is checked with the actual CSP, failed remote thumbnails, and hydrated Vue islands.
async function verifyDocuments() {
  for (const width of [320, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    await context.route("https://i.ytimg.com/**", (route) => route.abort());
    for (const { path } of pages) {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (event) => {
        if (event.type() === "error" && /Content Security Policy|Hydration/.test(event.text()))
          errors.push(event.text());
      });
      await page.goto(preview.origin + path);
      await page.waitForFunction(() =>
        [...document.querySelectorAll('astro-island[client="load"]')].every((el) => !el.hasAttribute("ssr")),
      );
      await settleBlockedClips(page);
      assert.equal(await page.locator("h1").count(), 1, `${width}px ${path}: one heading`);
      assert.equal(await page.locator("main").count(), 1, `${width}px ${path}: one main`);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
        `${width}px ${path}: overflow`,
      );
      assert.equal(errors.length, 0, `${width}px ${path}: ${errors.join("; ")}`);
      assert.equal(
        await page.locator('.media-card__image img[src^="https://i.ytimg.com"]').count(),
        0,
        `${width}px ${path}: failed image recovered`,
      );
      await page.close();
    }
    await context.close();
  }
  log.push(
    "All twelve routes at 320/390/768/1440px: one main/heading, no overflow, no runtime/CSP/hydration errors; failed thumbnails recover.",
  );
}

try {
  await verifyDocuments();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error" && /Content Security Policy|Hydration/.test(e.text())) errors.push(e.text());
  });
  await page.goto(`${preview.origin}/`);
  await page.locator('astro-island[client="load"]').waitFor({ state: "attached" });
  await page.waitForFunction(() => !document.querySelector('astro-island[client="load"]')?.hasAttribute("ssr"));
  await page.getByRole("button", { name: "Open navigation" }).click();
  assert.equal(await page.locator("body").evaluate((el) => el.classList.contains("nav-is-open")), true);
  assert.equal(await page.locator("#main-content").evaluate((el) => el.inert), true);
  assert.equal(await page.locator(".site-footer").evaluate((el) => el.inert), true);
  await page.waitForFunction(() => document.querySelector(".site-header__mobile-nav a") === document.activeElement);
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.locator(".nav-toggle").evaluate((el) => el === document.activeElement), true);
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.locator(".site-header__live-link").evaluate((el) => el === document.activeElement), true);
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(".nav-toggle").evaluate((el) => el === document.activeElement), true);
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");
  assert.equal(await page.locator("#main-content").evaluate((el) => el.inert), false);
  assert.equal(await page.locator(".site-footer").evaluate((el) => el.inert), false);
  log.push("Mobile menu focuses its first link, makes the background inert, traps Tab and restores focus/background on Escape.");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(100);
  assert.equal(await page.locator("body").evaluate((el) => el.classList.contains("nav-is-open")), false);
  assert.equal(await page.locator(".site-header__more").count(), 0);
  assert.equal(await page.locator(".site-header__main-nav > a").count(), 5);
  log.push("Resize closes the mobile menu; five direct desktop destinations replace the More menu.");
  await page.goto(`${preview.origin}/haven/#haven-door`);
  await page.waitForFunction(() =>
    [...document.querySelectorAll('astro-island[client="load"]')].every((el) => !el.hasAttribute("ssr")),
  );
  assert.equal(await page.getByRole("link", { name: /Enter Nari's Haven on Discord/ }).count(), 0);
  for (const name of ["Give the first knock", "Give the second knock", "Promise kindness · third knock"]) {
    const button = page.getByRole("button", { name, exact: true }).last();
    await button.focus();
    await page.keyboard.press("Enter");
  }
  const discord = page.getByRole("link", { name: /Enter Nari's Haven on Discord/ });
  await discord.waitFor({ state: "visible" });
  assert.equal(await discord.evaluate((el) => el === document.activeElement), true);
  await page.getByRole("button", { name: "Close the door behind me" }).click();
  assert.equal(await discord.count(), 0);
  assert.equal(
    await page
      .getByRole("button", { name: "Give the first knock", exact: true })
      .last()
      .evaluate((el) => el === document.activeElement),
    true,
  );
  log.push("Exactly three keyboard knocks reveal Discord, focus transfers, reset hides it and restores focus.");
  await page.getByRole("button", { name: "One floorboard looks a little loose" }).click();
  await page.getByRole("link", { name: "Follow the little light" }).click();
  await page.waitForURL("**/the-prinny-cult/");
  assert.equal(await page.locator(".site-header").count(), 0);
  assert.equal(await page.locator("meta[name=robots]").getAttribute("content"), "noindex, nofollow");
  await page.getByRole("link", { name: "Return upstairs" }).click();
  await page.waitForURL("**/haven/#haven-door");
  log.push("Floorboard reveal reaches the noindex standalone secret room and returns upstairs.");
  assert.equal(await page.locator(".room-passage, .haven-passport").count(), 0);
  log.push("Guided-tour and Passport UI are absent.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), "auto");
  log.push("Changing reduced motion disables smooth scrolling.");
  await context.route("https://i.ytimg.com/**", (r) => r.abort());
  for (const route of ["/streams/"]) {
    await page.goto(preview.origin + route);
    await page.waitForFunction(() =>
      [...document.querySelectorAll('astro-island[client="load"]')].every((el) => !el.hasAttribute("ssr")),
    );
    await settleBlockedClips(page);
    assert.equal(await page.locator('.media-card__image img[src^="https://i.ytimg.com"]').count(), 0);
    assert.equal(await page.locator('.media-card__image img[src^="/media/responsive/"]').count(), 3);
  }
  log.push("Early blocked thumbnails recover to three local illustrations on Streams.");
  for (const [path, destination] of [["/stories/", "/streams/#selected-moments"], ["/support/", "/haven/#support"], ["/resources/", "/nail-studio/#learning-shelf"]]) {
    await page.goto(preview.origin + path);
    await page.locator(`main .button[href="${destination}"]`).click();
    await page.waitForURL(preview.origin + destination);
  }
  log.push("Existing Stories, Support and Resources bookmarks lead to their consolidated sections.");
  assert.equal((await page.goto(`${preview.origin}/missing-room/`)).status(), 404);
  assert.match(await page.locator("h1").innerText(), /Ghostie moved/);
  log.push("Unknown URLs render the branded 404 with status 404.");
  assert.equal(errors.length, 0, JSON.stringify(errors));
  await context.close();
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  const nojsPage = await nojs.newPage();
  await nojsPage.goto(`${preview.origin}/`);
  assert.match(await nojsPage.locator("h1").innerText(), /Nari/);
  await nojsPage.locator(".site-header__fallback > summary").focus();
  await nojsPage.keyboard.press("Enter");
  await nojsPage.locator('.site-header__fallback-nav a[href="/meet-nari/"]').click();
  await nojsPage.waitForURL("**/meet-nari/");
  assert.match(await nojsPage.locator("h1").innerText(), /Hi, I'm Nari/);
  log.push("At 320px with JavaScript disabled, content and ordinary-room navigation remain usable.");
  await nojs.close();
  console.log(JSON.stringify({ passed: log }, null, 2));
} finally {
  await browser.close();
  await preview.close();
}
