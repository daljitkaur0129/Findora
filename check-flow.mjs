const base = process.env.FINDORA_URL || "http://127.0.0.1:5173/";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
p.setDefaultTimeout(12000);
p.on("pageerror", (e) => console.log(e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 240));
});
const click = (name) => p.getByText(name, { exact: true }).first().click();
const btn = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
try {
  await p.goto(base);
  await click("Explore Campus");
  await p.locator(".pin").first().waitFor();
  await btn("Top view");
  await btn("Reset camera");
  await btn("Locations");
  await p.locator(".locations button").nth(2).click();
  await p.locator("aside article").first().waitFor();
  await btn("Close panel");
  await btn("List");
  await p.locator("article").first().waitFor();
  console.log("campus ok");
  await click("Report Item");
  await click("I found an item");
  await click("Next");
  await click("Watch");
  await click("Next");
  await click("Next");
  await p.locator("[role=alert]").waitFor();
  await p.getByLabel("Item name").fill("Test watch");
  await p.getByLabel("Colour").fill("Black");
  await p.locator("textarea").fill("Nylon strap");
  await click("Next");
  await p.locator("input[type=file]").setInputFiles("mobile.png");
  await btn("Remove photo");
  await p.locator("input[type=file]").setInputFiles("desktop.png");
  await click("Next");
  await p.locator("canvas").waitFor();
  await p.waitForTimeout(1800);
  await p.locator("canvas").click();
  await btn("Undo");
  await p.locator("select").selectOption("3");
  await btn("Rotate");
  await click("Confirm placement");
  await click("Submit report");
  await click("View report");
  await btn("Save item");
  await p.reload();
  await p.getByText("Test watch", { exact: true }).first().waitFor();
  await p.getByText("Oak Hostel", { exact: true }).first().waitFor();
  await p.getByAltText("Photo 1").click();
  console.log("report and persistence ok");
  await click("Claim item");
  await p.getByLabel("Identifying details").fill("Test");
  await p.getByLabel("Distinguishing characteristics").fill("Blue");
  await click("Submit claim");
  await click("Approve");
  await click("Mark reunited");
  await click("Browse Items");
  await btn("Saved");
  await p.locator("select[aria-label=status]").selectOption("Reunited");
  await p.locator("article").first().waitFor();
  assert.equal(await p.locator("article").count(), 1);
  await click("Clear filters");
  await p.locator(".search input").fill("watch");
  await p.locator("select[aria-label=model]").selectOption("Watch");
  await btn("List");
  await click("Dashboard");
  await click("Claims");
  await p.getByText("Claim · Reunited").first().waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator(".tabs").getByText("Settings").click();
  await p
    .locator("input[type=text],input:not([type])")
    .first()
    .fill("Demo user");
  await click("Save profile");
  await p.reload();
  await p.getByText("Demo user’s dashboard").waitFor();
  console.log("claims, browse and profile ok");
  for (const url of [
    "report",
    "campus",
    "browse",
    "dashboard",
    "item/FD-8432",
  ]) {
    await p.goto(base + "#/" + url);
    await p.waitForTimeout(700);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
      url,
    );
  }
  console.log("mobile widths ok");
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k === "webgl2" ? null : get.call(this, k, ...args);
    };
  });
  await fallback.goto(base + "#/campus");
  await fallback.locator("article").first().waitFor();
  assert.equal(await fallback.locator("canvas").count(), 0);
  console.log("non-WebGL list ok");
} finally {
  await browser.close();
}
