import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const server = spawn(process.execPath, [
  "node_modules/vite/bin/vite.js",
  "--host",
  "127.0.0.1",
  "--port",
  "5179",
]);
let browser,
  checks = 0;
const check = (ok, label) => {
  assert.ok(ok, label);
  checks++;
  console.log("PASS " + label);
};
mkdirSync("test-results/notifications", { recursive: true });
try {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => {
      if (d.toString().includes("Local:")) resolve();
    });
    server.on("exit", reject);
    setTimeout(() => reject(Error("Vite timeout")), 15000).unref();
  });
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: ["--no-sandbox"],
  });
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
        viewport: { width, height: 900 },
      }),
      page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let settings = {},
      uploads = 0,
      revision = 0;
    const image = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=",
      "base64",
    );
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        path = url.pathname;
      if (path.startsWith("/api/")) {
        const headers = {
          "Access-Control-Allow-Origin": "http://127.0.0.1:5179",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Headers": "authorization,content-type",
          "Access-Control-Allow-Methods": "GET,PUT,POST,DELETE,OPTIONS",
        };
        if (req.method() === "OPTIONS")
          return route.fulfill({ status: 204, headers });
        if (path === "/api/admin/media/images") {
          uploads++;
          return route.fulfill({
            json: { data: { url: "https://example.test/notice.png" } },
            headers,
          });
        }
        if (path.includes("/display-settings/notification")) {
          if (req.method() === "PUT")
            settings = {
              ...JSON.parse(req.postData()),
              revision: String(++revision),
            };
          if (req.method() === "DELETE") {
            settings = {};
            return route.fulfill({ status: 204, headers });
          }
          return route.fulfill({
            json: path.includes("/admin/") || settings.enabled ? settings : {},
            headers,
          });
        }
        return route.fulfill({
          json: { data: { content: [], totalElements: 0 } },
          headers,
        });
      }
      if (url.hostname === "example.test")
        return route.fulfill({ contentType: "image/png", body: image });
      return route.continue();
    });
    const go = (screen, loggedIn = "false") =>
      page.goto(
        `http://127.0.0.1:5179/tests/ui/fixture.html?screen=${screen}&loggedIn=${loggedIn}`,
      );
    await go("admin-notifications");
    await page.getByLabel("Tiêu đề", { exact: true }).fill("Thông báo mới");
    await page
      .getByRole("button", { name: "Lưu thông báo", exact: true })
      .click();
    await page.getByText("Chọn ảnh thông báo", { exact: true }).waitFor();
    check(true, `${width}: validates required fields`);
    await page.locator("input[type=file]").setInputFiles({
      name: "notice.png",
      mimeType: "image/png",
      buffer: image,
    });
    await page.locator(".image-source-preview img").waitFor();
    check(uploads === 1, `${width}: image upload`);
    await page
      .getByLabel("Nội dung", { exact: true })
      .fill("Nội dung thông báo\nDòng thứ hai");
    await page.getByRole("switch").click();
    await page.getByRole("button", { name: "Xem trước", exact: true }).click();
    check(
      (await page.getByRole("dialog").innerText()).includes("Dòng thứ hai"),
      `${width}: preview`,
    );
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close" })
      .click();
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "PUT"),
      page.getByRole("button", { name: "Lưu thông báo", exact: true }).click(),
    ]);
    check(
      settings.enabled &&
        settings.content.includes("Dòng thứ hai") &&
        !settings.voucherCode,
      `${width}: save independent of voucher`,
    );
    check(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${width}: no horizontal overflow`,
    );
    await page.screenshot({
      path: `test-results/notifications/admin-${width}.png`,
      fullPage: true,
    });
    await go("notification");
    check(
      (await page.getByRole("dialog").count()) === 0,
      `${width}: guest hidden`,
    );
    await go("notification", "true");
    await page.getByRole("dialog").waitFor();
    check(true, `${width}: logged in popup`);
    await page.screenshot({
      path: `test-results/notifications/customer-${width}.png`,
      fullPage: true,
    });
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close" })
      .click();
    await page.reload();
    await page.waitForTimeout(200);
    check(
      (await page.getByRole("dialog").count()) === 0,
      `${width}: dismissal survives reload`,
    );
    await page.evaluate(() =>
      sessionStorage.setItem("promotion-login", "new-login"),
    );
    await page.reload();
    await page.getByRole("dialog").waitFor();
    check(true, `${width}: new login shows again`);
    await go("admin-notifications");
    await page.getByLabel("Tiêu đề", { exact: true }).fill("Đã sửa");
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "PUT"),
      page.getByRole("button", { name: "Lưu thông báo", exact: true }).click(),
    ]);
    check(settings.title === "Đã sửa", `${width}: edits saved`);
    await page.getByRole("switch").click();
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "PUT"),
      page.getByRole("button", { name: "Lưu thông báo", exact: true }).click(),
    ]);
    await go("notification", "true");
    await page.waitForTimeout(200);
    check(
      (await page.getByRole("dialog").count()) === 0,
      `${width}: disabled hidden`,
    );
    await go("admin-notifications");
    await page
      .getByRole("button", { name: "Xóa thông báo", exact: true })
      .click();
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "DELETE"),
      page.getByRole("button", { name: "Xóa", exact: true }).click(),
    ]);
    check(Object.keys(settings).length === 0, `${width}: deletion`);
    await go("admin-vouchers");
    check(
      (await page
        .getByRole("button", { name: "Quảng cáo", exact: true })
        .count()) === 0,
      `${width}: removed voucher advertisement`,
    );
    check(
      errors.length === 0,
      `${width}: no runtime errors: ${errors.join("; ")}`,
    );
    await context.close();
  }
  console.log(`${checks} checks passed`);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
