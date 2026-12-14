import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { discordUrl } from "../src/data/socials";
import pages from "../src/data/projectPages.json" with { type: "json" };

async function settle(page: Page): Promise<void> {
  await page.waitForFunction(() => [...document.querySelectorAll('astro-island[client="load"]')].every((el) => !el.hasAttribute("ssr")));
  await page.evaluate(() => document.fonts.ready);
}
async function scan(page: Page): Promise<void> {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
}
for (const width of [390, 1440]) {
  test(`all routes pass axe at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("https://i.ytimg.com/**", (route) => route.abort());
    for (const route of pages) {
      await page.goto(route.path);
      await settle(page);
      await scan(page);
      await expect(page.locator(".room-passage, .haven-passport")).toHaveCount(0);
    }
  });
  for (const [name, path] of [["home", "/"], ["meet", "/meet-nari/"], ["haven", "/haven/"], ["nails", "/nail-studio/"]] as const) {
    test(`${name} composition at ${width}px`, async ({ page, browserName }) => {
      // Eight Linux Chromium baselines; other engines run interaction/accessibility checks without sharing raster expectations.
      test.skip(browserName !== "chromium", "Visual baselines belong to the Chromium PR job.");
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      // Visual baselines use the local supported fallback rather than volatile remote media.
      await page.route("https://i.ytimg.com/**", (route) => route.abort());
      await page.goto(path);
      await settle(page);
      // Local font files keep these snapshots independent of optional Linux font aliases.
      const fonts = await page.evaluate(() => Array.from(document.fonts)
        .filter((face) => face.status === "loaded").map((face) => face.family));
      expect(fonts).toEqual(expect.arrayContaining(["Fraunces", "Nunito"]));
      // Hydrate visible clips before resolving images.
      for (const island of await page.locator('astro-island[client="visible"]').all()) {
        await island.evaluate((host) => host.firstElementChild?.scrollIntoView({ block: "center" }));
        await expect(island).not.toHaveAttribute("ssr");
      }
      await page.waitForFunction(() => [...document.querySelectorAll('astro-island[client="visible"]')].every((el) => !el.hasAttribute("ssr")));
      await expect(page.locator('.media-card__image img[src^="https://i.ytimg.com"]')).toHaveCount(0);
      for (const image of await page.locator("img").all()) {
        if (!(await image.isVisible())) continue;
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((element: HTMLImageElement) => element.decode().catch(() => undefined));
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await expect(page).toHaveScreenshot(`${name}-${width}.png`, { fullPage: true });
    });
  }
}

// Check actual nested boxes: an oversized figure can appear centered in its own box
// while the whole mascot overflows the emblem, especially across mobile overrides.
test("navigation Ghostie fits and centers in its frame across breakpoints", async ({ page }) => {
  await page.goto("/");
  await settle(page);
  for (const width of [320, 390, 768, 896, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const geometry = await page.locator(".brand-mark__emblem").evaluate((frame) => {
      const outer = frame.getBoundingClientRect();
      return [...frame.querySelectorAll("figure, img")].map((child) => {
        const box = child.getBoundingClientRect();
        return {
          dx: Math.abs(box.x + box.width / 2 - outer.x - outer.width / 2),
          dy: Math.abs(box.y + box.height / 2 - outer.y - outer.height / 2),
          contained: box.left >= outer.left && box.right <= outer.right && box.top >= outer.top && box.bottom <= outer.bottom
        };
      });
    });
    expect(geometry).toHaveLength(2);
    for (const box of geometry) {
      expect(box.dx).toBeLessThan(1);
      expect(box.dy).toBeLessThan(1);
      expect(box.contained).toBe(true);
    }
  }
});

test("navigation and every doorway state pass axe", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/haven/"); await settle(page);
  await page.getByRole("button", { name: "Open navigation" }).click(); await scan(page);
  await page.keyboard.press("Escape");
  for (const label of ["Give the first knock", "Give the second knock", "Promise kindness · third knock"]) {
    await page.getByRole("button", { name: label, exact: true }).last().click();
    await scan(page);
  }
  await expect(page.getByRole("link", { name: /Enter Nari's Haven on Discord/ })).toBeVisible();
  await page.getByRole("button", { name: "Close the door behind me" }).click();
  await scan(page);
});

const navigationPaths = ["/meet-nari/", "/streams/", "/nail-studio/", "/haven/", "/work-with-nari/"];

test.describe("Nail Studio shelf", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } });

  test("opens collections by keyboard and follows a product without sending a referrer", async ({ page }) => {
    const requests: string[] = [];
    const listing = "https://www.amazon.com/dp/B0DJQGC34H";
    await page.route("https://www.amazon.com/**", async (route) => {
      requests.push(route.request().url());
      await route.fulfill({ body: "Amazon listing fixture" });
    });
    await page.goto("/nail-studio/#learning-shelf");
    const categories = page.locator("#learning-shelf details");
    await expect(categories).toHaveCount(4);
    await expect(page.locator("#learning-shelf details[open]")).toHaveCount(0);
    const nailArt = categories.filter({ hasText: "Seasonal stickers" });
    const summary = nailArt.locator("summary");
    const product = nailArt.getByRole("link", { name: /Snowflake Nail Stickers.*Amazon/ });
    await expect(nailArt.locator("a").first()).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(product).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(product).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(requests).toEqual([]);
    const [request] = await Promise.all([
      page.waitForRequest(listing),
      page.keyboard.press("Enter"),
    ]);
    await expect(page).toHaveURL(listing);
    expect(request.headers().referer).toBeUndefined();
    expect(requests).toEqual([listing]);
  });
});

test("Haven support reflows with enlarged text across system serif fonts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/haven/"); await settle(page);
  for (const font of ['"DejaVu Serif"', '"Liberation Serif"', 'serif']) {
    await page.evaluate((font) => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.style.setProperty("--font-display", font);
    }, font);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), font).toBe(false);
  }
});

for (const width of [390, 1440]) {
  test(`footer links receive clicks across their full height at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/"); await settle(page);
    // Model Netlify's injected fixed review drawer, which the site's frame policy blocks.
    await page.evaluate(() => {
      const drawer = document.createElement("div");
      drawer.dataset.netlifyDeployId = "review-fixture";
      drawer.dataset.netlifySiteId = "review-fixture";
      drawer.style.cssText = "position:fixed;bottom:0;left:calc(50% - 390px);width:780px;height:48px;z-index:2147483647";
      document.body.append(drawer);
      document.querySelectorAll<HTMLAnchorElement>(".site-footer a").forEach((link) => {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          link.dataset.testClicks = String(Number(link.dataset.testClicks ?? 0) + 1);
        });
      });
    });
    for (const link of await page.locator(".site-footer a").all()) {
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      expect(box).not.toBeNull();
      for (const fraction of [0.2, 0.5, 0.8]) {
        await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height * fraction);
      }
      await expect(link).toHaveAttribute("data-test-clicks", "3");
    }
  });
}

for (const viewport of [{ width: 320, height: 568 }, { width: 896, height: 568 }]) {
  test(`five-destination navigation stays reachable at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/"); await settle(page);
    await expect(page.locator(".site-header__more")).toHaveCount(0);
    const mobile = viewport.width < 896;
    const navigation = page.locator(mobile ? ".site-header__mobile-nav" : ".site-header__main-nav");
    if (mobile) await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(navigation.locator("a")).toHaveCount(5);
    expect(await navigation.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(navigationPaths);
    for (const link of await navigation.locator("a").all()) {
      await link.focus();
      await expect(link).toBeFocused();
      const box = await link.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
    }
    if (mobile) {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
      await expect(page.locator("#main-content")).not.toHaveAttribute("inert");
      await page.getByRole("button", { name: "Open navigation" }).click();
    }
    await navigation.locator('a[href="/work-with-nari/"]').focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/work-with-nari\//);
    await settle(page);
    if (mobile) await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(page.locator(mobile ? ".site-header__mobile-nav" : ".site-header__main-nav").locator('a[aria-current="page"]')).toHaveAttribute("href", "/work-with-nari/");
  });
}

test("native navigation remains usable before enhancement or without JavaScript", async ({ browser }) => {
  for (const failure of ["disabled-js", "blocked-header-module"] as const) {
    const context = await browser.newContext({ javaScriptEnabled: failure !== "disabled-js", viewport: { width: 320, height: 568 } });
    const page = await context.newPage();
    if (failure === "blocked-header-module") await page.route(/\/assets\/SiteHeader\./, (route) => route.abort());
    await page.goto("http://127.0.0.1:4175/");
    const navigation = page.locator(".site-header__fallback-nav");
    const summary = page.locator(".site-header__fallback > summary");
    await expect(navigation).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(navigation).toBeVisible();
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
    expect(await navigation.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(navigationPaths);
    const destination = navigation.locator('a[href="/work-with-nari/"]');
    await destination.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/work-with-nari\//);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    await context.close();
  }
});

for (const open of [false, true]) {
  test(`delayed header enhancement preserves geometry and ${open ? "an open menu" : "summary focus"}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    let resumeHeader: (() => void) | undefined;
    const headerGate = new Promise<void>((resolve) => { resumeHeader = resolve; });
    let intercepted = false;
    await page.route(/\/assets\/SiteHeader\./, async (route) => {
      intercepted = true;
      await headerGate;
      await route.continue();
    });
    try {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect.poll(() => intercepted).toBe(true);
      const geometry = () => page.locator(".site-header").evaluate((header) => ({
        height: header.getBoundingClientRect().height,
        mainTop: document.querySelector("main")!.getBoundingClientRect().top,
      }));
      const before = await geometry();
      const summary = page.locator(".site-header__fallback > summary");
      await summary.focus();
      if (open) {
        await page.keyboard.press("Enter");
        await expect(page.locator(".site-header__fallback-nav")).toBeVisible();
        expect(Math.abs((await geometry()).mainTop - before.mainTop)).toBeLessThan(1);
      }
      resumeHeader?.();
      await settle(page);
      const after = await geometry();
      expect(Math.abs(after.height - before.height)).toBeLessThan(1);
      expect(Math.abs(after.mainTop - before.mainTop)).toBeLessThan(1);
      if (open) {
        await expect(page.locator(".site-header__mobile-nav a").first()).toBeFocused();
        await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#main-content")).toHaveAttribute("inert", "");
        await page.keyboard.press("Escape");
      }
      await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
    } finally {
      resumeHeader?.();
    }
  });
}

test("static documents survive JavaScript and enhancement failure", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } });
  const page = await context.newPage();
  for (const route of pages) {
    await page.goto(`http://127.0.0.1:4175${route.path}`);
    await expect(page.locator("h1")).toHaveCount(1);
    if (route.path === "/streams/") {
      await expect(page.locator('.media-card__image img[src^="/media/responsive/"]')).toHaveCount(3);
      await expect(page.locator('.media-card__image img[src^="https:"]')).toHaveCount(0);
    }
    if (route.path === "/nail-studio/") await expect(page.getByRole("searchbox")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
  await context.close();
});

test("reduced motion, save-data and mobile never fetch decorative runtimes", async ({ browser }) => {
  for (const mode of ["reduced", "save-data", "mobile"] as const) {
    const context = await browser.newContext({ reducedMotion: mode === "reduced" ? "reduce" : "no-preference", viewport: { width: mode === "mobile" ? 390 : 1440, height: 900 } });
    if (mode === "save-data") await context.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
    const page = await context.newPage();
    const enhancements: string[] = [];
    page.on("request", (request) => { if (/\/assets\/(motion|atmosphere)\./.test(request.url())) enhancements.push(request.url()); });
    await page.goto("http://127.0.0.1:4175/"); await settle(page);
    await page.waitForTimeout(1800);
    expect(enhancements).toEqual([]);
    await expect(page.locator("[data-atmosphere], [data-atmosphere-control]")).toHaveCount(0);
    await context.close();
  }
});

test("optional chunk failure leaves the page and navigation usable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route(/\/assets\/(motion|atmosphere)\./, (route) => route.abort());
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/"); await settle(page); await page.waitForTimeout(1800);
  await expect(page.locator("h1")).toContainText("Nari");
  await page.getByRole("link", { name: "Meet Nari", exact: true }).first().click();
  await expect(page).toHaveURL(/\/meet-nari\//);
  expect(errors).toEqual([]);
});

test("native navigation retains back and forward behavior", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.getByRole("link", { name: "Meet Nari", exact: true }).first().click();
    await expect(page).toHaveURL(/\/meet-nari\//);
    await page.goBack({ waitUntil: "domcontentloaded" }); await expect(page).toHaveURL("http://127.0.0.1:4175/");
    await page.goForward({ waitUntil: "domcontentloaded" }); await expect(page).toHaveURL(/\/meet-nari\//);
    await page.goBack({ waitUntil: "domcontentloaded" });
  }
  expect(errors).toEqual([]);
});


for (const viewport of [{ width: 390, height: 568 }, { width: 768, height: 900 }, { width: 1920, height: 1080 }, { width: 3840, height: 2160 }]) {
  test(`short phone, text enlargement or wide layout at ${viewport.width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    for (const path of ["/", "/meet-nari/", "/haven/", "/nail-studio/", "/work-with-nari/"]) {
      await page.goto(path); await settle(page);
      if (viewport.width <= 768) await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${path} at ${viewport.width}px`).toBe(false);
      await expect(page.locator("h1")).toBeVisible();
    }
  });
}

// The invitation is a native disclosure until the required door island has actually mounted.
for (const failure of ["disabled-js", "blocked-door-module"] as const) {
  test(`community invitation survives ${failure}`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: failure !== "disabled-js", viewport: { width: 320, height: 568 } });
    const page = await context.newPage();
    if (failure === "blocked-door-module") await page.route(/\/assets\/HavenDoor\./, (route) => route.abort());
    await page.goto("http://127.0.0.1:4175/haven/");
    const disclosure = page.locator(".haven-invitation-fallback");
    await expect(disclosure).toBeVisible();
    await disclosure.locator("summary").focus();
    await page.keyboard.press("Enter");
    const invite = disclosure.getByRole("link", { name: /Join Nari's Haven on Discord/ });
    await expect(invite).toBeVisible();
    await expect(invite).toHaveAttribute("href", discordUrl);
    expect(await page.locator(".haven-charter").evaluate((charter) => Boolean(charter.compareDocumentPosition(document.querySelector(".haven-invitation-fallback")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await expect(page.getByRole("button", { name: "Give the first knock", exact: true }).last()).toBeDisabled();
    await context.close();
  });
}

for (const width of [320, 1440]) {
  test(`painted door lights both lanterns before revealing the invitation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/haven/#haven-door");
    await settle(page);
    const porch = page.locator(".haven-threshold");
    const door = porch.locator(".haven-threshold__door");
    const lanterns = porch.locator(".lamp--lit");
    const progress = porch.getByRole("status");
    const invite = porch.getByRole("link", { name: /Enter Nari's Haven on Discord/ });
    const room = porch.locator(".haven-threshold__gathering");
    const painting = porch.getByRole("img", { name: /Nari reaches out/ });
    const panel = door.locator(".door-leaf");
    const exterior = await porch.locator(".porch__wall, .door-leaf img").evaluateAll((images: HTMLImageElement[]) =>
      Promise.all(images.map(async (image) => { await image.decode(); return image.currentSrc; })),
    );
    expect(exterior).toHaveLength(2);
    expect(exterior[0]).toMatch(/haven-porch.*\.webp$/);
    expect(exterior[1]).toBe(exterior[0]);
    await expect(panel).toHaveCSS("transition-property", "none");
    await expect(panel).toHaveCSS("transform", "none");
    for (let step = 0; step < 3; step++) {
      await expect(invite).toHaveCount(0);
      await expect(lanterns).toHaveCount(step);
      await expect(painting).toHaveCount(0);
      await expect(progress).toContainText(`${step} of 3 knocks`);
      await expect(porch.locator('[aria-current="step"]')).toContainText(["Arrive", "Belong", "Promise"][step]);
      if (step) await expect(porch.locator(".porch__guest img")).toHaveAttribute("src", step === 1 ? /sleeping/ : /peek/);
      if (step === 2) await expect(panel).not.toHaveCSS("transform", "none");
      await door.click();
    }
    await expect(invite).toBeFocused();
    await expect(invite).toHaveAttribute("href", discordUrl);
    await expect(porch.locator(".porch__guest")).toHaveCount(0);
    await expect(painting).toBeVisible();
    expect(await painting.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return img.currentSrc;
    })).toMatch(/haven-common-room.*\.webp$/);
    await expect(progress).toContainText("Welcome to the common room");
    await expect(room).toHaveCSS("transition-property", "none");
    await expect(room).toHaveCSS("clip-path", /^inset\(0px( round 0px)?\)$/);
    expect(await room.boundingBox()).toEqual(await porch.locator(".porch__wall").boundingBox());
    await expect(door).toHaveCSS("opacity", "0");
    await porch.getByRole("button", { name: "Close the door behind me" }).click();
    await expect(invite).toHaveCount(0);
    await expect(painting).toHaveCount(0);
    await expect(room).toHaveAttribute("aria-hidden", "true");
    await expect(lanterns).toHaveCount(0);
    await expect(door).toHaveCSS("opacity", "1");
    await expect(panel).toHaveCSS("transform", "none");
  });
}

test("the room and invitation share the phone viewport when space permits", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/haven/#haven-door");
  await settle(page);
  const door = page.locator(".haven-threshold__door");
  const invite = page.getByRole("link", { name: /Enter Nari's Haven on Discord/ });
  for (const size of ["100%", "200%"]) {
    await page.evaluate((value) => { document.documentElement.style.fontSize = value; }, size);
    for (let i = 0; i < 3; i++) await door.click();
    await expect(invite).toBeFocused();
    await expect(invite).toBeInViewport({ ratio: 1 });
    if (size === "100%") {
      const room = page.locator(".haven-threshold__gathering");
      await expect(room).toBeInViewport({ ratio: 1 });
      expect((await room.boundingBox())!.y).toBeGreaterThanOrEqual((await page.locator(".site-header").boundingBox())!.height);
    }
    await page.getByRole("button", { name: "Close the door behind me" }).click();
  }
});

for (const control of ["painted-door", "story-action"] as const) {
  test(`three keyboard knocks and focus/reset via ${control}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/*.webp", (route) => route.abort());
    await page.goto("/haven/"); await settle(page);
    await expect(page.locator(".haven-invitation-fallback")).toHaveCount(0);
    const invitation = page.getByRole("link", { name: /Enter Nari's Haven on Discord/ });
    for (const label of ["Give the first knock", "Give the second knock", "Promise kindness · third knock"]) {
      await expect(invitation).toHaveCount(0);
      const buttons = page.getByRole("button", { name: label, exact: true });
      await (control === "painted-door" ? buttons.first() : buttons.last()).focus();
      await page.keyboard.press("Enter");
    }
    await expect(invitation).toBeFocused();
    await expect(invitation).toHaveAttribute("href", discordUrl);
    await page.getByRole("button", { name: "Close the door behind me" }).focus();
    await page.keyboard.press("Enter");
    await expect(invitation).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Give the first knock", exact: true }).last()).toBeFocused();
  });
}


// Document scrollWidth can hide clipped controls when decorative overflow is suppressed.
test("visible controls remain within the viewport at 390px with 200% text", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://i.ytimg.com/**", (route) => route.abort());
  for (const route of pages.filter(({ id }) => id !== "prinnyCult")) {
    await page.goto(route.path); await settle(page);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const clipped = await page.locator("main a, main button, .site-footer a").evaluateAll((elements) => elements
      .filter((element) => element.getClientRects().length && getComputedStyle(element).visibility !== "hidden")
      .map((element) => ({ label: element.textContent?.trim(), rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1))
      .map(({ label, rect }) => ({ label, left: rect.left, right: rect.right })));
    expect(clipped, route.path).toEqual([]);
  }
});

for (const width of [320, 768, 1440]) {
  test(`painted arrivals fill their frames at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.route("https://i.ytimg.com/**", (route) => route.abort());
    await page.setViewportSize({ width, height: 900 });
    for (const route of pages) {
      await page.goto(route.path);
      await expect(page.locator("[data-atmosphere], [data-atmosphere-control]")).toHaveCount(0);
      const painting = page.locator(".room-arrival__painting");
      if (await painting.count()) {
        await expect(painting).toHaveCSS("background-size", "cover");
        await expect(painting).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), route.path).toBe(false);
      }
    }
  });
}

test("stream dates roll off an open page while the Twitch schedule stays reachable", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-06T12:00:00Z") });
  await page.goto("/streams/");
  await page.evaluate(async () => {
    await customElements.whenDefined("stream-dates");
    const host = document.createElement("stream-dates");
    host.dataset.published = "2026-11-06T11:00:00Z";
    host.dataset.expires = "2026-11-06T12:10:00Z";
    host.innerHTML = '<ul><li data-start="2026-11-06T12:05:00Z">Earlier</li><li data-start="2026-11-06T13:00:00Z">Later</li></ul>';
    document.querySelector(".stream-schedule")!.append(host);
  });
  const sample = page.locator("stream-dates").last();
  await expect(sample.locator("li:visible")).toHaveCount(2);
  await page.clock.fastForward("05:00");
  await expect(sample.locator("li:visible")).toHaveText(["Later"]);
  await page.clock.fastForward("05:00");
  await expect(sample).toBeHidden();
  await expect(page.getByRole("link", { name: "Check stream times on Twitch" })).toBeVisible();
});

test("nail search filters across collections and restores the reader's open shelf", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/nail-studio/#learning-shelf");
  const search = page.getByRole("searchbox", { name: "Search nail picks" });
  const shelf = page.locator("#learning-shelf");
  const collections = shelf.locator("details");
  const status = shelf.getByRole("status");
  await expect(search).toBeVisible();
  await collections.first().locator("summary").click();
  await search.fill("  SNOWflake   stickers ");
  await expect(status).toHaveText("1 item");
  await expect(shelf.locator("details:visible")).toHaveCount(1);
  await expect(shelf.getByRole("link", { name: /Snowflake Nail Stickers/ })).toBeVisible();
  await search.fill("Seche");
  await expect(status).toHaveText("2 items");
  await expect(shelf.locator(".nail-product:visible")).toHaveCount(2);
  await search.fill("no-such-product");
  await expect(status).toContainText("No matches");
  await expect(shelf.locator("details:visible")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Clear search" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(status).toHaveText("64 items");
  await expect(shelf.locator("details:visible")).toHaveCount(4);
  await expect(shelf.locator("details[open]")).toHaveCount(1);
  await expect(collections.first()).toHaveAttribute("open", "");
});

test("the painted scene never covers the greeting or primary actions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 928, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await settle(page);
    for (const target of await page.locator(".arrival-subtitle, .arrival-actions a").all()) {
      await target.scrollIntoViewIfNeeded();
      expect(await target.evaluate((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      }), String(width)).toBe(true);
    }
  }
});

test("a successful thumbnail replaces the local clip painting", async ({ page }) => {
  await page.route("https://i.ytimg.com/**", (route) =>
    route.fulfill({ path: "public/favicon.png", contentType: "image/png" }));
  await page.goto("/");
  const image = page.locator(".media-card__image");
  await image.scrollIntoViewIfNeeded();
  await expect(image.locator(".media-card__thumbnail")).toHaveCSS("opacity", "1");
  await expect(image.locator("img")).toHaveCount(1);
  await expect(image.locator("img")).toHaveAttribute("referrerpolicy", "no-referrer");
});
