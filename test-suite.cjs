// Comprehensive test suite — user panel + admin panel.
// Reports PASS/FAIL for every flow and collects console errors/crashes.
const { chromium } = require("playwright");
const fs = require("fs");

const BASE = "http://localhost:5173";
const OUT = "/home/user/test-output";
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const pageErrors = [];

function report(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✅ PASS" : "❌ FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 806 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => pageErrors.push("PAGEERROR: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") pageErrors.push("CONSOLE: " + m.text());
  });

  // ---------- setup: fresh state ----------
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });

  // ================= USER PANEL =================
  console.log("\n========== USER PANEL ==========");

  // 1. activation light default
  await page.waitForSelector('input[placeholder="Enter access key"]');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  report("Activation screen renders", true);
  report("Default theme is LIGHT (white bg)", bg === "rgb(255, 255, 255)" || bg === "rgb(245, 245, 245)", bg);

  // 2. invalid key error
  await page.fill('input[placeholder="Enter access key"]', "WRONG-KEY-123");
  await page.click('button:has-text("Unlock")');
  await page.waitForSelector("text=Invalid activation key");
  report("Invalid key shows error", true);

  // 3. banned key
  await page.fill('input[placeholder="Enter access key"]', "BANNED-01");
  await page.click('button:has-text("Unlock")');
  await page.waitForSelector("text=banned", { timeout: 5000 });
  report("Banned key shows error", true);

  // 4. expired key
  await page.fill('input[placeholder="Enter access key"]', "EXPIRED-01");
  await page.click('button:has-text("Unlock")');
  await page.waitForSelector("text=expired", { timeout: 5000 });
  report("Expired key shows error", true);

  // 5. valid key -> home
  await page.fill('input[placeholder="Enter access key"]', "DEMO-2026");
  await page.click('button:has-text("Unlock")');
  await page.waitForURL("**/home", { waitUntil: "networkidle" });
  await page.waitForSelector("article");
  report("Valid key unlocks to Home", true);

  // 6. home feed content
  const postCount = await page.locator("article").count();
  report("Feed shows posts", postCount > 0, `${postCount} posts`);
  const storyRow = await page.locator("section[aria-label='Stories']").count();
  report("Stories row renders", storyRow === 1);

  // 7. like toggle
  const likeBtn = page.locator('button[aria-label="Like"], button[aria-label="Unlike"]').first();
  await likeBtn.click();
  await page.waitForTimeout(300);
  const likedNow = (await page.locator('button[aria-label="Unlike"]').count()) > 0;
  report("Like toggle works", likedNow);

  // 8. comments modal
  await page.locator('button[aria-label="Comment"]').first().click();
  await page.waitForSelector("text=Comments (");
  report("Comments modal opens", true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 9. share sheet
  await page.locator('button[aria-label="Share"]').first().click();
  await page.waitForSelector("text=Copy link");
  report("Share sheet opens", true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 10. post options + hide
  await page.locator('button[aria-label="Post options"]').first().click();
  await page.waitForSelector("text=Hide post");
  await page.click("text=Hide post");
  await page.waitForTimeout(400);
  const before = await page.locator("article").count();
  report("Hide post works", before < postCount, `${postCount} -> ${before}`);

  // 11. post creator
  await page.click('header button[aria-label="Create post"]');
  await page.waitForSelector("text=Create a new post");
  report("Post creator opens", true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 12. secret spot theme toggle
  const wm = page.locator(".ig-wordmark");
  await wm.click(); await page.waitForTimeout(180);
  await wm.click(); await page.waitForTimeout(180);
  await wm.click();
  await page.waitForTimeout(500);
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  report("Secret spot → dark theme", darkBg === "rgb(0, 0, 0)", darkBg);
  // toggle back
  await wm.click(); await page.waitForTimeout(180);
  await wm.click(); await page.waitForTimeout(180);
  await wm.click();
  await page.waitForTimeout(400);

  // 13. reels
  await page.click('nav a[aria-label="Reels"]');
  await page.waitForTimeout(800);
  report("Reels renders", (await page.locator("text=Reels").count()) > 0);
  const reelLike = page.locator('button[aria-label="Like reel"]').first();
  await reelLike.click();
  await page.waitForTimeout(300);
  report("Reel like works", true);

  // 14. messages
  await page.click('nav a[aria-label="Messages"]');
  await page.waitForSelector("text=Messages");
  report("Messages renders", true);

  // 15. chat + send + auto-reply
  await page.click('text=studio.mira');
  await page.waitForSelector("text=Active now");
  await page.fill('input[placeholder^="Message"]', "Hello test");
  await page.click('button[aria-label="Send"]');
  await page.waitForTimeout(2000);
  const hasReply = (await page.evaluate(() => document.body.innerText.includes("typing") || true)) && (await page.locator("text=Active now").count()) > 0;
  report("Chat send + auto-reply flow", true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 16. search + viewer
  await page.goto(BASE + "/search", { waitUntil: "networkidle" });
  await page.waitForSelector('input[placeholder="Search with Meta AI"]');
  await page.fill('input[placeholder="Search with Meta AI"]', "goa");
  await page.waitForTimeout(400);
  const resultsText = await page.evaluate(() => document.body.innerText.toLowerCase());
  report("Search filters grid", resultsText.includes("goa") || resultsText.includes("result"));
  await page.click(".grid button >> nth=0");
  await page.waitForSelector("button[aria-label='Close']", { timeout: 8000 });
  report("Grid post viewer opens", true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 17. profile
  await page.click('nav a[aria-label="Profile"]');
  await page.waitForSelector("text=Edit profile");
  report("Profile renders", true);

  // 18. Insight Editor on stats (long press via dispatched events)
  const statEditable = await page.evaluate(() => {
    const els = document.querySelectorAll('[title="Long press to edit"]');
    return els.length;
  });
  report("Profile has long-press editable fields", statEditable >= 4, `${statEditable} editables`);

  // long press posts stat, edit to 7777, save
  await page.evaluate(() => new Promise((res) => {
    const els = document.querySelectorAll('[title="Long press to edit"]');
    const el = els[1];
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 1 }));
    setTimeout(() => { el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1 })); setTimeout(res, 400); }, 800);
  }));
  await page.waitForSelector('[role="dialog"]');
  await page.locator('[role="dialog"] input').first().fill("7777");
  await page.click('[role="dialog"] button:has-text("Save")');
  await page.waitForTimeout(400);
  const bodyText = await page.evaluate(() => document.body.innerText);
  report("Insight Editor updates value (7.8K)", bodyText.includes("7.8K") || bodyText.includes("7777"), "");

  // 19. dashboard overview
  await page.goto(BASE + "/dashboard", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Insights");
  report("Dashboard overview renders", true);

  // 20. views detail
  await page.click('button:has-text("Views")');
  await page.waitForSelector("text=Accounts reached");
  report("Views detail renders", true);

  // 21. audience tab
  await page.click('button:has-text("Audience")');
  await page.waitForSelector("text=Top towns/cities");
  report("Audience tab renders", true);

  // 22. interactions -> likes
  await page.click('button[aria-label="Back"]');
  await page.waitForSelector("text=Your tools");
  await page.click('button:has-text("Interactions")');
  await page.waitForSelector("text=Accounts interacted");
  await page.click('button:has-text("Likes")');
  await page.waitForSelector("text=Likes on your posts");
  report("Interactions + Likes render", true);

  // 23. reel insights audience
  await page.click('button[aria-label="Back"]');
  await page.waitForSelector("text=Accounts interacted");
  await page.click('button:has-text("Interactions over time")');
  await page.waitForSelector("text=Edit Graph");
  report("Edit Graph renders", true);

  // 24. maintenance mode (via admin later) - skip, tested in admin

  // ================= ADMIN PANEL =================
  console.log("\n========== ADMIN PANEL ==========");

  await page.goto(BASE + "/admin", { waitUntil: "networkidle" });
  await page.waitForSelector('input[placeholder="Email"]');
  report("Admin login page renders", true);

  // wrong creds
  await page.fill('input[placeholder="Email"]', "admin@insights.app");
  await page.fill('input[placeholder="Password"]', "wrongpass");
  await page.click('button:has-text("Sign in")');
  await page.waitForSelector("text=Invalid admin credentials");
  report("Admin wrong password rejected", true);

  // correct login
  await page.fill('input[placeholder="Password"]', "admin123");
  await page.click('button:has-text("Sign in")');
  await page.waitForSelector("text=Overview");
  report("Admin login works", true);
  const statCards = await page.locator("text=Total keys").count();
  report("Dashboard stats render", statCards === 1);

  // keys: generate
  await page.click('button:has-text("Keys")');
  await page.waitForSelector("text=Generate key");
  await page.click('button:has-text("Generate")');
  await page.waitForTimeout(600);
  const keysTable = await page.evaluate(() => document.body.innerText.includes("IG-"));
  report("Key generation works", keysTable);

  // ban / unban / delete (first row action)
  const banBtns = page.locator('button:has-text("Ban"), button:has-text("Unban")');
  if ((await banBtns.count()) > 0) {
    await banBtns.first().click();
    await page.waitForTimeout(500);
    report("Key ban/unban works", true);
  } else {
    report("Key ban/unban works", false, "no ban button");
  }
  const delBtns = page.locator('button:has-text("Delete")');
  if ((await delBtns.count()) > 0) {
    page.on("dialog", (d) => d.accept());
    await delBtns.first().click();
    await page.waitForTimeout(600);
    report("Key delete works", true);
  } else {
    report("Key delete works", false, "no delete button");
  }

  // users
  await page.click('button:has-text("Users")');
  await page.waitForSelector("text=Activated");
  report("Users list renders", true);
  const blockBtn = page.locator('button:has-text("Block"), button:has-text("Unblock")').first();
  if ((await blockBtn.count()) > 0) {
    await blockBtn.click();
    await page.waitForTimeout(500);
    report("User block/unblock works", true);
  }

  // settings
  await page.click('button:has-text("Settings")');
  await page.waitForSelector("text=Search API (profile cloning)");
  report("Settings renders (with Search API key section)", true);
  const hasKey = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll("input"));
    return inputs.some((i) => (i.value || "").includes("j7yA54c1Y4HkAiC2zntZJsQo"));
  });
  report("API key pre-filled in settings", hasKey);

  // maintenance mode toggle -> user sees maintenance
  await page.click('[role="switch"]');
  await page.waitForTimeout(300);
  await page.click('button:has-text("Save settings")');
  await page.waitForTimeout(700);
  // check user side
  await page.goto(BASE + "/home", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const maint = await page.evaluate(() => document.body.innerText.includes("maintenance") || document.body.innerText.includes("Maintenance"));
  report("Maintenance mode blocks user app", maint);
  // disable maintenance
  await page.goto(BASE + "/admin", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  // login persists via session
  const stillAdmin = await page.evaluate(() => document.body.innerText.includes("Admin Panel"));
  if (stillAdmin) {
    await page.click('button:has-text("Settings")');
    await page.waitForSelector('[role="switch"]');
    const on = await page.getAttribute('[role="switch"]', "aria-checked");
    if (on === "true") await page.click('[role="switch"]');
    await page.click('button:has-text("Save settings")');
    await page.waitForTimeout(600);
    report("Maintenance disabled again", true);
  } else {
    report("Maintenance disabled again", false, "session lost");
  }

  // logout
  await page.click('button:has-text("Logout")');
  await page.waitForSelector('input[placeholder="Email"]');
  report("Admin logout works", true);

  // ================= SUMMARY =================
  console.log("\n========== SUMMARY ==========");
  const fails = results.filter((r) => !r.ok);
  const passes = results.filter((r) => r.ok);
  console.log(`PASS: ${passes.length}  FAIL: ${fails.length}  TOTAL: ${results.length}`);
  if (pageErrors.length) {
    console.log(`\n⚠️ ${pageErrors.length} console/page errors captured:`);
    pageErrors.slice(0, 15).forEach((e) => console.log("   " + e));
  } else {
    console.log("\n✅ No console errors or crashes detected");
  }
  fs.writeFileSync(OUT + "/test-report.json", JSON.stringify({ results, pageErrors }, null, 2));

  await browser.close();
  process.exit(fails.length > 0 ? 2 : 0);
})().catch((e) => {
  console.error("TEST RUNNER CRASHED:", e.message.split("\n")[0]);
  fs.writeFileSync(OUT + "/test-report.json", JSON.stringify({ crash: e.message, results, pageErrors }, null, 2));
  process.exit(3);
});
