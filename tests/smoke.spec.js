import { test, expect } from "@playwright/test";

// Collect uncaught page errors so a broken bundle fails the test.
function trackErrors(page) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("v1 (current site)", () => {
  test("root still renders the current portfolio", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Check Out my Projects" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const path of ["/v2/", "/#/v2"]) {
  test.describe(`v2 at ${path}`, () => {
    test("renders the hero and intro panel", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: /Derrick\s*Sanchez/ })).toBeVisible();
      await expect(page.getByText("Built with intention")).toBeAttached();
      await expect(page.locator("canvas").first()).toBeAttached();
      await page.screenshot({ path: test.info().outputPath("hero.png") });
      expect(errors).toEqual([]);
    });
  });
}

test.describe("v2 globe", () => {
  test("globe canvas fills its frame and loads the Earth texture", async ({ page }) => {
    const errors = trackErrors(page);
    const texture = page.waitForResponse((r) => r.url().includes("earth-muted") && r.ok());
    await page.goto("/v2/");
    await texture;
    const canvas = page.locator(".hero-experience__globe-wrap canvas");
    await expect(canvas).toBeVisible();
    // R3F sizes the canvas after measuring its frame; the browser default is 300x150.
    await expect.poll(async () => (await canvas.boundingBox())?.width ?? 0, { timeout: 10_000 }).toBeGreaterThan(300);
    await expect.poll(async () => (await canvas.boundingBox())?.height ?? 0).toBeGreaterThan(300);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: test.info().outputPath("globe.png") });
    expect(errors).toEqual([]);
  });
});

test.describe("v2 scroll story", () => {
  test("globe stays on screen through the hero timeline and About text appears", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/v2/");
    await expect(page.locator(".hero-experience__globe-wrap canvas")).toBeVisible();
    const vh = await page.evaluate(() => window.innerHeight);
    const vw = await page.evaluate(() => window.innerWidth);

    for (const f of [1, 2, 3]) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(f * vh));
      await page.waitForTimeout(1500); // scrub: 1 eases for about a second
      const box = await page.locator(".hero-experience__globe-wrap").boundingBox();
      const centreX = box.x + box.width / 2;
      const centreY = box.y + box.height / 2;
      expect(centreX, `globe centre x at ${f} screens`).toBeGreaterThan(0);
      expect(centreX, `globe centre x at ${f} screens`).toBeLessThan(vw);
      expect(centreY, `globe centre y at ${f} screens`).toBeGreaterThan(0);
      expect(centreY, `globe centre y at ${f} screens`).toBeLessThan(vh);
    }

    // End of the timeline: whole globe visible, About text shown, no sideways scrolling
    const end = await page.locator(".hero-experience__globe-wrap").boundingBox();
    expect(end.x).toBeGreaterThanOrEqual(0);
    expect(end.x + end.width).toBeLessThanOrEqual(vw);
    await expect(page.locator(".hero-experience__about")).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
    await page.screenshot({ path: test.info().outputPath("scroll-end.png") });
    expect(errors).toEqual([]);
  });
});

test.describe("v2 KC-10 flyover", () => {
  test("loads the model lazily, flies it across on scroll and credits the creator", async ({ page }) => {
    const errors = trackErrors(page);
    let modelRequested = false;
    page.on("request", (req) => {
      if (/kc10-[^/]*\.glb$/.test(req.url())) modelRequested = true;
    });
    await page.goto("/v2/");
    await page.waitForTimeout(500);
    // the model isn't fetched while the visitor is still at the top of the hero
    expect(modelRequested).toBe(false);

    const section = page.locator(".kc10-flyover");
    const top = await section.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const model = page.waitForResponse((res) => /kc10-[^/]*\.glb$/.test(res.url()) && res.ok());
    const h = page.viewportSize().height;
    await page.evaluate((y) => window.scrollTo(0, y), top + 0.9 * h); // 60% through the 150% pin
    const res = await model;
    // keep the download small
    expect(Number((await res.headerValue("content-length")) || (await res.body()).length)).toBeLessThan(3_000_000);

    const canvas = page.getByTestId("kc10-canvas").locator("canvas");
    await expect(canvas).toBeVisible();
    await expect(page.locator(".kc10-flyover__caption")).toHaveCSS("opacity", "1", { timeout: 5000 });

    const credit = page.locator(".kc10-flyover__credit");
    await expect(credit).toContainText("Muhamad Mirza Arrafi");
    await expect(credit.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by/4.0/"
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
});

test.describe("v2 skills and projects", () => {
  test("sections render with working project links", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/v2/");
    const skills = page.locator("#skills");
    await skills.scrollIntoViewIfNeeded();
    await expect(skills.getByRole("heading", { name: "Skills" })).toBeVisible();
    await expect(skills.getByText("Java", { exact: true })).toBeVisible();

    const projects = page.locator("#projects");
    await projects.scrollIntoViewIfNeeded();
    await expect(projects.getByRole("heading", { name: "Projects" })).toBeVisible();
    const cards = projects.locator(".project-card");
    await expect(cards).toHaveCount(2);

    // Every link is a real https URL; every card has a Source code link to GitHub.
    const hrefs = await projects.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    for (const href of hrefs) expect(href).toMatch(/^https:\/\/\S+$/);
    for (const card of await cards.all()) {
      await expect(card.getByRole("link", { name: "Source code" })).toHaveAttribute("href", /^https:\/\/github\.com\/sancdd01\//);
    }
    await page.screenshot({ path: test.info().outputPath("projects.png"), fullPage: false });
    expect(errors).toEqual([]);
  });
});

test.describe("v2 let's talk", () => {
  test("shows the email with a mailto link and a working copy button", async ({ page, context, browserName }) => {
    const errors = trackErrors(page);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await page.goto("/v2/");
    const section = page.locator("#contact");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { name: "Let's talk" })).toBeVisible();
    await expect(section.getByRole("link", { name: "derrick@derricksanchez.dev" })).toHaveAttribute(
      "href",
      "mailto:derrick@derricksanchez.dev"
    );
    await expect(section.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/sancdd01");
    await expect(section.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/derrickdsanchez/"
    );

    await section.getByRole("button", { name: "Copy email" }).click();
    await expect(section.getByRole("button", { name: "Copied" })).toBeVisible();
    if (browserName === "chromium") {
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("derrick@derricksanchez.dev");
    }
    expect(errors).toEqual([]);
  });
});

test.describe("v2 polish", () => {
  test("uses the self-hosted fonts and no Google Fonts request", async ({ page }) => {
    const errors = trackErrors(page);
    const external = [];
    page.on("request", (req) => {
      if (/fonts\.(googleapis|gstatic)\.com/.test(req.url())) external.push(req.url());
    });
    await page.goto("/v2/");
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => ({
      heading: getComputedStyle(document.querySelector("h1")).fontFamily,
      body: getComputedStyle(document.querySelector(".portfolio-experience")).fontFamily,
      loaded: document.fonts.check('600 32px "Fraunces Variable"') && document.fonts.check('16px "Inter Variable"'),
    }));
    expect(fonts.heading).toContain("Fraunces");
    expect(fonts.body).toContain("Inter");
    expect(fonts.loaded).toBe(true);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

  test.describe("small phone, reduced motion", () => {
    test.use({ viewport: { width: 375, height: 667 }, reducedMotion: "reduce" });

    test("hero cross-fades to About without moving, and nothing overflows at 375px", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto("/v2/");
      const h = 667;
      await page.evaluate((y) => window.scrollTo(0, y), 3 * h);
      await expect(page.locator(".hero-experience__about")).toHaveCSS("opacity", "1", { timeout: 5000 });
      await expect(page.getByTestId("globe-canvas")).toBeVisible();

      // walk the rest of the page checking for sideways overflow
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += h) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      }
      expect(errors).toEqual([]);
    });
  });
});
