// Run against a running dev server or a built preview. All interactions are
// read-only. The WhatsApp window is intercepted before submitting the form.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const baseURL = process.argv[2] || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: "chrome" });

async function check(width, mobile) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height: 844 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(12000);
  const select = (selector) => page.locator(selector).first();
  const activate = (el) => (mobile ? el.tap() : el.click());
  const nav = (path) => activate(select(`header a[href="${path}"]:visible`));
  const center = (el) =>
    el.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  const solid = async (selector) => {
    const color = await select(selector).evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    assert.match(color, /^rgb\(/, selector + " should be opaque, got " + color);
  };
  const dialog = async () => {
    await page.waitForSelector("body > [role=dialog] .product-details");
    await solid(".product-sheet");
    await solid(".product-details");
    const enquiry = select(".product-details a");
    assert.equal(new URL(await enquiry.getAttribute("href")).hostname, "wa.me");
    await center(enquiry);
    assert(
      await select(".product-sheet button").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight;
      }),
      "Close button out of reach",
    );
    assert(
      await select(".product-sheet").evaluate(
        (el) => el.scrollWidth <= el.clientWidth,
      ),
    );
  };

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const strip = select(".marquee");
  await center(strip);
  await page.waitForFunction(
    () => document.querySelector(".marquee")?.scrollLeft > 8,
  );
  const start = await strip.evaluate((el) => el.scrollLeft);
  await page.waitForFunction(
    (x) => document.querySelector(".marquee").scrollLeft > x + 12,
    start,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  const stopped = await strip.evaluate((el) => el.scrollLeft);
  await page.waitForTimeout(400);
  assert.equal(await strip.evaluate((el) => el.scrollLeft), stopped);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  const card = select("article a");
  if (await card.count()) {
    await center(card);
    const y = await page.evaluate(() => scrollY);
    await activate(card);
    await dialog();
    await activate(select(".product-sheet button"));
    await page.waitForSelector(".hero");
    await page.waitForFunction((y) => Math.abs(scrollY - y) < 3, y);
  }

  await nav("/products");
  await solid(".sticky");
  const last = page.locator("article > a").last();
  await center(last);
  const y = await page.evaluate(() => scrollY);
  await activate(last);
  await dialog();
  await page.keyboard.press("Escape");
  await page.waitForSelector("[role=dialog]", { state: "detached" });
  assert(Math.abs((await page.evaluate(() => scrollY)) - y) < 3);
  assert(!(await page.evaluate(() => document.getElementById("root").inert)));

  await activate(page.locator(".category-filters button").nth(1));
  await page.waitForURL(/category=/);
  await page.waitForFunction(() => {
    const heading = document.querySelector("main h2").getBoundingClientRect();
    return (
      heading.top >=
        document.querySelector(".sticky").getBoundingClientRect().bottom - 1 &&
      heading.bottom < innerHeight
    );
  });
  await activate(select(".category-filters button"));
  await select("input[type=search]").fill("no-matches-999999");
  await activate(page.getByText("Clear filters", { exact: true }));
  await select("select").selectOption("az");
  await center(card);
  await activate(card);
  await dialog();
  await page.reload({ waitUntil: "domcontentloaded" });
  await dialog();
  await page.keyboard.press("Escape");
  await page.waitForSelector("[role=dialog]", { state: "detached" });

  await nav("/gallery");
  await page.waitForSelector(".controls-container.visible");
  await activate(page.getByRole("button", { name: "Fit", exact: true }));
  await page.waitForFunction(() => {
    const r = document.querySelector("#canvasWrapper").getBoundingClientRect();
    return (
      r.left >= 0 &&
      r.right <= innerWidth &&
      r.top >=
        document.querySelector("header").getBoundingClientRect().bottom &&
      r.bottom <=
        document.querySelector("#controlsContainer").getBoundingClientRect().top
    );
  });
  await page.keyboard.press("2");
  await page.waitForFunction(
    () =>
      document.querySelector(".grid-item").getBoundingClientRect().width >=
      191.9,
  );
  await select('.grid-item[tabindex="0"]').evaluate((el) => el.click());
  await page.waitForSelector(".image-title-overlay.active");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".scaling-image-overlay", { state: "detached" });
  await nav("/about");
  await page.waitForSelector(".story");
  await nav("/contact");
  await page.evaluate(() => {
    window.open = (url) => {
      window.draft = url;
    };
  });
  await select("form input").fill("Browser check");
  await select("textarea").fill("Catalogue please");
  await activate(select("form button"));
  const url = new URL(await page.evaluate(() => window.draft));
  assert.equal(url.hostname, "wa.me");
  assert(url.searchParams.get("text").includes("Catalogue please"));
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Passed at ${width}px on ${baseURL}`);
}

try {
  await check(390, true);
  await check(1280, false);
} finally {
  await browser.close();
}
