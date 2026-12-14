const base = process.env.FINDORA_URL || "http://127.0.0.1:5173/";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: [
    "--enable-unsafe-swiftshader",
    "--disable-background-timer-throttling",
  ],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 960 } });
page.on("pageerror", (e) => console.log(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 300));
});
await page.goto(base);
await page.waitForTimeout(5500);
await page.screenshot({ path: "desktop.png", timeout: 30000 });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1500);
await page.screenshot({ path: "mobile.png" });

await page.goto(base + "#/report");
await page.getByText("Next", { exact: true }).click();
await page.waitForFunction(
  () =>
    document.querySelectorAll(".objects img").length === 12 &&
    [...document.querySelectorAll(".objects img")].every(
      (i) => i.naturalWidth > 0,
    ),
);
for (const button of await page.locator(".objects button").all()) {
  await button.click();
  await page.waitForSelector(".viewer canvas");
  await page.waitForTimeout(220);
}
console.log("12 models rendered");
for (const tab of [
  "reports",
  "lost",
  "found",
  "saved",
  "claims",
  "recovered",
  "activity",
  "settings",
]) {
  await page.goto(base + "#/dashboard/" + tab);
  await page.waitForSelector(".tabs .active");
}
await page.goto(base + "#/report/FD-8424");
await page.waitForSelector(".placing canvas");
await page.goto(base + "#/unknown");
await page.getByText("Return home").waitFor();
console.log("dashboard tabs, edit and fallback routes ok");
await browser.close();
