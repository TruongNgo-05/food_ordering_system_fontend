import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../..", import.meta.url));
const outputDir = join(root, "test-results", "baseline");
mkdirSync(outputDir, { recursive: true });
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5173"],
  { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
);
let browser;
let checks = 0;
const check = (value, message) => {
  assert.ok(value, message);
  checks++;
  console.log("PASS " + message);
};
const saved = [
  {
    id: 1,
    receiverName: "Nguyễn Văn A",
    receiverPhone: "0912345678",
    address: "12 Phố Huế, phường Hai Bà Trưng, Hà Nội",
    isDefault: true,
  },
  {
    id: 2,
    receiverName: "Trần Thị B",
    receiverPhone: "0987654321",
    address: "25 Trần Phú, Hà Nội",
    isDefault: false,
  },
];
try {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => {
      if (d.toString().includes("Local:")) resolve();
    });
    server.stderr.on("data", (d) => console.error(d.toString()));
    server.once("exit", (code) => reject(new Error("Vite " + code)));
    setTimeout(() => reject(new Error("Vite timeout")), 15000).unref();
  });
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", async (route) => {
      const url = route.request().url();
      if (url.includes("provinces.open-api.vn")) {
        let result = [{ code: 1, name: "Thành phố Hà Nội" }];
        if (url.includes("/p/1"))
          result = {
            code: 1,
            name: "Thành phố Hà Nội",
            wards: [{ code: 4, name: "Phường Hai Bà Trưng" }],
            districts: [{ code: 1, name: "Quận Ba Đình" }],
          };
        if (url.includes("/d/1"))
          result = {
            code: 1,
            wards: [{ code: 4, name: "Phường Hai Bà Trưng" }],
          };
        return route.fulfill({
          json: result,
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      }
      if (url.includes("fonts.google") || url.includes("wikimedia"))
        return route.abort();
      if (!url.includes("/api/")) return route.continue();
      if (route.request().method() === "OPTIONS")
        return route.fulfill({
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "content-type,authorization",
          },
        });
      let data = [];
      if (url.includes("/address"))
        data =
          route.request().method() === "GET"
            ? saved
            : { id: 1, ...JSON.parse(route.request().postData() || "{}") };
      if (url.includes("my-orders"))
        data = {
          content: [
            {
              orderId: 1,
              orderCode: "ORDC123456",
              status: "CONFIRMED",
              totalPrice: 150000,
              createdAt: "2026-11-05T10:00:00",
              items: [],
              payment: { paymentMethodType: "ONLINE", paymentStatus: "PAID" },
            },
          ],
          number: 0,
          totalElements: 1,
        };
      if (url.includes("/staff/tables"))
        data = [
          {
            id: 1,
            tableId: 1,
            tableNumber: "01",
            capacity: 4,
            status: "AVAILABLE",
            walkInAllowed: true,
          },
          {
            id: 2,
            tableId: 2,
            tableNumber: "02",
            capacity: 6,
            status: "AVAILABLE",
            walkInAllowed: true,
          },
        ];
      if (url.includes("/table-reservations"))
        data = { content: [], totalElements: 0 };
      return route.fulfill({
        json: { data },
        headers: {
          "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
          "Access-Control-Allow-Headers": "content-type,authorization",
        },
      });
    });
    const goto = async (screen, logged = true) => {
      await page.goto(
        `http://127.0.0.1:5173/tests/ui/fixture.html?screen=${screen}&loggedIn=${logged}`,
      );
      await page.waitForTimeout(800);
    };
    if (process.env.STAFF_ONLY) {
      await goto("staff");
      console.log(
        await page.evaluate(() =>
          Array.from(document.querySelectorAll("body *"))
            .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 15)
            .map((el) => ({
              tag: el.tagName,
              cls: el.className,
              right: el.getBoundingClientRect().right,
              width: innerWidth,
            })),
        ),
      );
      await context.close();
      continue;
    }
    await goto("404");
    await page.screenshot({
      path: `${outputDir}/404-${width}.png`,
      fullPage: true,
    });
    check(
      await page
        .getByRole("heading", { name: "Trang bạn tìm chưa có trong thực đơn" })
        .isVisible(),
      `404 ${width}`,
    );
    check(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `404 no overflow ${width}`,
    );
    await goto("floating", false);
    check(
      (await page.locator(".floating-contact-widget").count()) === 0,
      `guest controls hidden at top ${width}`,
    );
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(100);
    check(
      (await page
        .locator(".floating-contact-widget .floating-icon")
        .count()) === 1,
      `guest only Zalo ${width}`,
    );
    check(
      await page.locator(".customer-back-to-top-btn").isVisible(),
      `back to top appears ${width}`,
    );
    await goto("floating", true);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(100);
    check(
      (await page
        .locator(".floating-contact-widget .floating-icon")
        .count()) === 2,
      `logged in adds chat ${width}`,
    );
    if (width < 600)
      check(
        await page
          .locator(".floating-icon-label")
          .first()
          .evaluate((el) => getComputedStyle(el).display === "none"),
        `mobile hides hover labels`,
      );
    await page.getByRole("button", { name: "Về đầu trang" }).click();
    await page.waitForTimeout(700);
    check(
      (await page.locator(".floating-contact-widget").count()) === 0,
      `controls disappear after back to top ${width}`,
    );
    await goto("orders");
    await page.waitForTimeout(700);
    await page.screenshot({
      path: `${outputDir}/orders-${width}.png`,
      fullPage: true,
    });
    const search = await page
      .locator(".customer-search>.ant-input-affix-wrapper")
      .boundingBox();
    const range = await page.locator(".customer-date-range").boundingBox();
    check(
      Math.abs(search.y - range.y) < 2,
      `search and range same row ${width}`,
    );
    const tabs = await page
      .locator(".ord-filter-btn")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().y));
    check(
      Math.max(...tabs) - Math.min(...tabs) < 2,
      `status tabs one row ${width}`,
    );
    check(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `orders no page overflow ${width}`,
    );
    await page.locator(".customer-date-range").click();
    await page.waitForTimeout(150);
    const popup = page.locator(".customer-date-popup");
    check(await popup.isVisible(), `date picker opens ${width}`);
    const popupBox = await popup.boundingBox();
    check(popupBox.width <= width, `date popup fits screen ${width}`);
    await page.keyboard.press("Escape");

    await goto("address");
    await page.screenshot({
      path: `${outputDir}/address-${width}.png`,
      fullPage: true,
    });
    check(
      await page.getByText("Nguyễn Văn A", { exact: true }).isVisible(),
      `saved addresses ${width}`,
    );
    await page.locator(".address-book-actions .ant-btn-link").first().click();
    await page
      .getByRole("textbox", { name: "Địa chỉ chi tiết" })
      .fill("99 Địa chỉ mới, Hà Nội");
    const request = page.waitForRequest(
      (req) => req.method() === "PUT" && req.url().includes("/address/1"),
    );
    await page.getByRole("button", { name: "Lưu và dùng địa chỉ" }).click();
    const update = JSON.parse((await request).postData());
    check(
      update.address.startsWith("99 Địa chỉ mới") &&
        update.address.includes("Phường Hai Bà Trưng"),
      `edit full street address ${width}`,
    );
    await goto("wheel");
    const wheel = page.locator(".bktm-wheel-list");
    check(
      await wheel.evaluate((el) => el.clientHeight === 220),
      `wheel fixed viewport ${width}`,
    );
    const visible = await page
      .locator(".bktm-wheel-item")
      .evaluateAll((els) => {
        const box = els[0].parentElement.getBoundingClientRect();
        return els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.top >= box.top && r.bottom <= box.bottom;
          })
          .map((el) => el.textContent);
      });
    check(
      visible.includes("1 người") && visible.includes("2 người"),
      `wheel options below selected visible ${width}`,
    );
    await wheel.evaluate((el) => {
      el.scrollTop = 20 * 44;
      el.dispatchEvent(new Event("scroll"));
    });
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Xác Nhận", exact: true }).click();
    check(
      (await page.locator("#selected").textContent()) === "20",
      `wheel can choose last option ${width}`,
    );
    await page.screenshot({
      path: `${outputDir}/wheel-${width}.png`,
      fullPage: true,
    });
    await goto("staff");
    await page.screenshot({
      path: `${outputDir}/staff-${width}.png`,
      fullPage: true,
    });
    check(
      await page
        .getByRole("heading", { name: "Sơ đồ bàn", exact: true })
        .isVisible(),
      `staff floor plan ${width}`,
    );
    check(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `staff no page overflow ${width}`,
    );
    check(
      errors.length === 0,
      `no runtime errors ${width}: ${errors.join(";")}`,
    );
    await context.close();
  }
  console.log("TOTAL " + checks);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
