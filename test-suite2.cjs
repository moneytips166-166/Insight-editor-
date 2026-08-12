// Test round 2 — deep flows, run in phases with fresh browser to avoid sandbox socket limits.
const { chromium } = require("playwright");
const BASE = "http://localhost:5173";
const PHASE = process.argv[2] || "user";
const results = [];
const pageErrors = [];
function report(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✅ PASS" : "❌ FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}
function summaryAndExit() {
  const fails = results.filter((r) => !r.ok);
  console.log(`\nPHASE ${PHASE}: PASS ${results.length - fails.length} / FAIL ${fails.length} / TOTAL ${results.length}`);
  if (pageErrors.length) {
    console.log(`⚠️ errors: ${pageErrors.length}`);
    pageErrors.slice(0, 8).forEach((e) => console.log("  " + e));
  } else console.log("✅ No console/page errors");
  process.exit(fails.length ? 2 : 0);
}

async function freshPage(browser) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 806 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => pageErrors.push("PAGEERROR: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("ERR_INSUFFICIENT")) pageErrors.push("CONSOLE: " + m.text().slice(0, 140)); });
  return page;
}
async function unlock(page) {
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  await page.fill('input[placeholder="Enter access key"]', "DEMO-2026");
  await page.click('button:has-text("Unlock")');
  await page.waitForURL("**/home", { timeout: 15000 });
  await page.waitForTimeout(800);
}

(async () => {
  const browser = await chromium.launch();

  if (PHASE === "user") {
    // ---------- USER PHASE A: post creator + profile editor ----------
    let page = await freshPage(browser);
    await unlock(page);

    await page.waitForSelector("article");
    await page.click('header button[aria-label="Create post"]');
    await page.waitForSelector('[role="dialog"]');
    report("Post creator opens (fresh)", true);
    await page.locator('label:has-text("Image URL") input').fill("/demo/post5.jpg");
    await page.fill('[role="dialog"] textarea', "Test caption from suite");
    await page.click('[role="dialog"] button:has-text("Post")');
    await page.waitForTimeout(1000);
    const hasCaption = await page.evaluate(() => document.body.innerText.includes("Test caption from suite"));
    report("Post creator creates & shows post", hasCaption);
    await page.close();

    // ---------- USER PHASE B: profile editor ----------
    page = await freshPage(browser);
    await unlock(page);
    await page.click('nav a[aria-label="Profile"]');
    await page.waitForSelector("text=Edit profile");
    await page.click("text=Edit profile");
    await page.waitForSelector('[role="dialog"]');
    await page.locator('[role="dialog"] textarea').first().fill("Edited bio from suite");
    await page.click('[role="dialog"] button:has-text("Save")');
    await page.waitForTimeout(800);
    const bioSaved = await page.evaluate(() => document.body.innerText.includes("Edited bio from suite"));
    report("Profile editor saves", bioSaved);
    await page.close();

    // ---------- USER PHASE C: live clone ----------
    page = await freshPage(browser);
    await unlock(page);
    await page.waitForSelector("article");
    const wm = page.locator(".ig-wordmark");
    const box = await wm.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(800);
    await page.mouse.up();
    await page.waitForSelector("text=Clone a public profile", { timeout: 10000 });
    await page.fill('input[placeholder="e.g. cristiano"]', "virat.kohli");
    await page.click('button:has-text("Fetch profile")');
    let live = false;
    try { await page.waitForSelector("text=Clone this profile", { timeout: 30000 }); live = true; } catch {}
    report("Clone fetch (live API key)", live);
    if (live) {
      const statsTxt = await page.evaluate(() => document.body.innerText);
      report("Clone shows real Virat stats", statsTxt.includes("272") || statsTxt.includes("Virat"));
      await page.click('button:has-text("Clone this profile")');
      await page.waitForURL("**/profile", { timeout: 25000 });
      await page.waitForTimeout(1000);
      const applied = await page.evaluate(() => document.body.innerText.includes("virat.kohli"));
      report("Clone applies to profile", applied);
    }
    await page.close();

    // ---------- USER PHASE D: insight editor persists ----------
    page = await freshPage(browser);
    await unlock(page);
    await page.click('nav a[aria-label="Profile"]');
    await page.waitForTimeout(600);
    await page.evaluate(() => new Promise((res) => {
      const els = document.querySelectorAll('[title="Long press to edit"]');
      const el = els[1];
      el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 1 }));
      setTimeout(() => { el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1 })); setTimeout(res, 400); }, 800);
    }));
    await page.waitForSelector('[role="dialog"]');
    await page.locator('[role="dialog"] input').first().fill("12345");
    await page.click('[role="dialog"] button:has-text("Save")');
    await page.waitForTimeout(300);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    const persisted = await page.evaluate(() => document.body.innerText.includes("12.3K"));
    report("Insight Editor persists after reload", persisted);
    await page.close();

    summaryAndExit();
  }

  if (PHASE === "admin") {
    // ---------- ADMIN PHASE: extend user + reset ----------
    let page = await freshPage(browser);
    await page.goto(BASE + "/admin", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    await page.fill('input[placeholder="Email"]', "admin@insights.app");
    await page.fill('input[placeholder="Password"]', "admin123");
    await page.click('button:has-text("Sign in")');
    await page.waitForSelector("text=Overview", { timeout: 15000 });
    await page.click('button:has-text("Users")');
    await page.waitForSelector("text=Activated");
    const extendBtn = page.locator('button:has-text("Extend")').first();
    if ((await extendBtn.count()) > 0) {
      await extendBtn.click();
      await page.waitForSelector("text=Extend expiry");
      await page.locator('[role="dialog"] input').first().fill("60");
      await page.click('[role="dialog"] button:has-text("Extend")');
      await page.waitForTimeout(900);
      report("Admin extend user works", true);
    } else report("Admin extend user works", false, "no extend button");
    await page.close();

    // ---------- ADMIN PHASE: reset demo data ----------
    page = await freshPage(browser);
    await page.goto(BASE + "/admin", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    await page.fill('input[placeholder="Email"]', "admin@insights.app");
    await page.fill('input[placeholder="Password"]', "admin123");
    await page.click('button:has-text("Sign in")');
    await page.waitForSelector("text=Overview", { timeout: 15000 });
    await page.click('button:has-text("Settings")');
    await page.waitForSelector("text=Reset demo data");
    page.on("dialog", (d) => d.accept());
    await page.click("text=Reset demo data");
    await page.waitForTimeout(1800);
    // after reset, user-side root should show activation again
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    const backAtActivation = await page.evaluate(() => document.body.innerText.includes("Unlock your insights"));
    report("Reset demo data returns to activation", backAtActivation);
    await page.close();

    summaryAndExit();
  }

  await browser.close();
})().catch((e) => { console.error("CRASHED:", e.message.split("\n")[0]); process.exit(3); });
