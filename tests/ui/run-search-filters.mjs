import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../..", import.meta.url));
const outputDir = join(root, "test-results", "search-filters");
mkdirSync(outputDir, { recursive: true });
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5173"],
  { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
);
let browser,
  page,
  checks = 0;
const check = (ok, label) => {
  assert.ok(ok, label);
  console.log("PASS " + label);
  checks++;
};
try {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (data) => {
      if (data.toString().includes("Local:")) resolve();
    });
    server.once("exit", (c) => reject(new Error("Vite " + c)));
    setTimeout(() => reject(new Error("Vite timeout")), 15000).unref();
  });
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  for (const width of process.env.UI_WIDTHS
    ? process.env.UI_WIDTHS.split(",").map(Number)
    : [320, 390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const cors = {
      "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "content-type,authorization",
    };
    await page.route("**/*", async (route) => {
      const request = route.request(),
        url = new URL(request.url()),
        path = url.pathname;
      if (url.hostname !== "127.0.0.1" && !path.startsWith("/api/"))
        return route.abort();
      if (!path.startsWith("/api/")) return route.continue();
      if (request.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers: cors });
      let data = { content: [], totalElements: 0, number: 0 };
      if (path === "/api/users/categories")
        data = {
          content: [
            { id: 1, name: "Món chính" },
            { id: 2, name: "Đồ uống" },
          ],
        };
      if (path === "/api/blog")
        return route.fulfill({
          json: { version: 1, fields: {} },
          headers: cors,
        });
      if (path === "/api/refunds/admin")
        return route.fulfill({ json: data, headers: cors });
      return route.fulfill({ json: { data }, headers: cors });
    });
    const goto = async (screen) => {
      await page.goto(
        `http://127.0.0.1:5173/tests/ui/fixture.html?screen=${screen}&loggedIn=true`,
      );
      await page.waitForTimeout(800);
    };
    await goto("orders");
    const alignment = await page
      .locator(".customer-search > .ant-input-affix-wrapper")
      .evaluate((element) => {
        const wrapper = element.getBoundingClientRect(),
          input = element.querySelector("input").getBoundingClientRect(),
          icon = element
            .querySelector(".ant-input-prefix")
            .getBoundingClientRect();
        return {
          wrapperHeight: wrapper.height,
          inputHeight: input.height,
          iconCenter: icon.y + icon.height / 2,
          inputCenter: input.y + input.height / 2,
          wrapperCenter: wrapper.y + wrapper.height / 2,
        };
      });
    check(
      Math.abs(alignment.iconCenter - alignment.inputCenter) <= 1,
      "customer icon and text align " + width,
    );
    check(
      Math.abs(alignment.inputCenter - alignment.wrapperCenter) <= 1,
      "customer text vertically centered " + width,
    );
    check(
      alignment.inputHeight < alignment.wrapperHeight,
      "inner input fits wrapper " + width,
    );
    const searched = page.waitForRequest(
      (r) =>
        r.url().includes("/order/my-orders") &&
        new URL(r.url()).searchParams.get("orderCode") === "ORD123",
    );
    await page.getByRole("textbox", { name: "Tìm mã đơn..." }).fill("ORD123");
    await searched;
    check(true, "customer order search still sends query " + width);
    await page.screenshot({
      path: `${outputDir}/search-customer-${width}.png`,
      fullPage: true,
    });
    for (const screen of process.env.DEBUG_REFUND
      ? ["admin-refunds"]
      : ["admin-foods", "admin-users", "admin-refunds"]) {
      await goto(screen);

      const geometry = await page
        .locator(".admin-inline-filter")
        .evaluate((element) =>
          Array.from(element.children)
            .filter((el) => !el.classList.contains("filter-divider"))
            .map((el) => {
              const r = el.getBoundingClientRect();
              return {
                y: r.y,
                bottom: r.bottom,
                x: r.x,
                right: r.right,
                width: r.width,
              };
            }),
        );
      if (width <= 768)
        check(
          geometry.length >= 2 &&
            geometry.every(
              (r) => r.width >= 24 && r.x >= 0 && r.right <= width + 1,
            ) &&
            Math.max(...geometry.map((r) => r.y)) -
              Math.min(...geometry.map((r) => r.y)) <=
              1,
          screen + " filters and search same row " + width,
        );
      check(
        await page.evaluate(
          (limit) => document.documentElement.scrollWidth <= limit + 1,
          width,
        ),
        screen + " no page overflow " + width,
      );
      if (screen === "admin-foods") {
        const filterRequest = page.waitForRequest(
          (r) =>
            r.url().includes("/admin/foods") &&
            new URL(r.url()).searchParams.get("categoryId") === "2",
        );
        await page.locator(".admin-inline-filter .ant-select").click();
        await page
          .locator(".ant-select-dropdown:visible .ant-select-item-option")
          .filter({ hasText: "Đồ uống" })
          .click();
        await filterRequest;
        check(true, "food category filter still works " + width);
      }
      if (screen === "admin-refunds") {
        const refundRequest = page.waitForRequest(
          (r) =>
            r.url().includes("/refunds/admin") &&
            new URL(r.url()).searchParams.get("status") === "PROCESSING",
        );
        await page.locator(".admin-inline-filter > .ant-select").click();
        await page
          .locator(".ant-select-dropdown:visible .ant-select-item-option")
          .filter({ hasText: "Chờ hoàn tiền" })
          .click();
        await refundRequest;
        check(true, "refund status filter remains clickable " + width);
      }
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `${outputDir}/${screen}-filters-${width}.png`,
        fullPage: true,
      });
    }
    check(
      errors.length === 0,
      "no runtime errors " + width + ": " + errors.join(";"),
    );
    await context.close();
  }
  console.log("TOTAL " + checks);
} catch (error) {
  await page?.screenshot({
    path: join(outputDir, "failure.png"),
    fullPage: true,
  });
  throw error;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
