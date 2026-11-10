import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5173"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let browser,
  checks = 0;
const check = (v, s) => {
  assert.ok(v, s);
  checks++;
  console.log("PASS " + s);
};
mkdirSync("test-results/requested", { recursive: true });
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
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    const errors = [];
    const requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let settings = {};
    const today = new Date().toISOString().slice(0, 10);
    const foods = Array.from({ length: 4 }, (_, i) => ({
      id: i + 1,
      foodId: i + 1,
      name: "Món ăn " + (i + 1),
      foodName: "Món ăn " + (i + 1),
      price: 75000,
      status: i !== 0,
      categoryId: 1,
      rating: 4.5,
      averageRating: 4.5,
      reviewCount: 15,
      soldCount: 8,
    }));
    await page.route("**/*", async (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        p = u.pathname;
      if (p.startsWith("/api/")) {
        requests.push({
          path: p,
          params: Object.fromEntries(u.searchParams),
          method: req.method(),
          body: req.postData(),
        });
        const headers = {
          "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Headers": "authorization,content-type",
          "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
        };
        const raw = (data) => route.fulfill({ json: data, headers });
        const respond = (data) => raw({ data });
        if (req.method() === "OPTIONS")
          return route.fulfill({ status: 204, headers });
        if (p.includes("/display-settings/")) {
          const key = p.split("/").pop();
          if (req.method() === "PUT")
            settings[key] = JSON.parse(req.postData());
          return raw(settings[key] || {});
        }
        if (p === "/api/admin/dashboard")
          return raw({
            totalOrders: 12,
            todayRevenue: 100000,
            revenueByDay: Array.from({ length: 7 }, (_, i) => ({
              date: "2026-11-0" + (i + 1),
              day: "T" + (i + 1),
              revenue: (i + 1) * 100000,
            })),
          });
        if (p === "/api/admin/voucher")
          return respond({
            content: [
              {
                id: 1,
                voucherCode: "JLEREXISTING",
                discount: 25,
                discountType: "PERCENT",
                startDate: today + "T00:00:00",
                endDate: "2099-12-31T00:00:00",
              },
            ],
            totalElements: 1,
            totalPages: 1,
          });
        if (p === "/api/customer/review/1") {
          const pg = Number(u.searchParams.get("page") || 0);
          return respond({
            content: Array.from({ length: pg === 0 ? 10 : 5 }, (_, i) => ({
              id: pg * 10 + i + 1,
              username: "Khách " + (pg * 10 + i + 1),
              rating: 5,
              comment: "Đánh giá " + (pg * 10 + i + 1),
              createdAt: today + "T12:00:00",
            })),
            totalElements: 15,
          });
        }
        if (p.includes("/food-review"))
          return respond({ content: foods, totalElements: 4 });
        if (p.endsWith("/foods"))
          return respond({ content: foods, totalElements: 4 });
        if (p.endsWith("/categories"))
          return respond({
            content: [{ id: 1, name: "Món chính" }],
            totalElements: 1,
          });
        if (p === "/api/staff/tables")
          return respond(
            Array.from({ length: 6 }, (_, i) => ({
              id: i + 1,
              tableNumber: "Bàn " + (i + 1),
              capacity: 4,
              status: "AVAILABLE",
            })),
          );
        if (p.includes("/table-sessions/history"))
          return respond(
            Array.from({ length: 12 }, (_, i) => ({
              id: i + 1,
              orderCode: "ORD" + i,
              tableId: 1,
              tableNumber: "Bàn 1",
              startedAt: today + "T10:00:00",
              endedAt: (i === 11 ? "2020-01-01" : today) + "T12:00:00",
              totalAmount: 75000,
              paymentMethod: "CASH",
              batches: [
                {
                  id: 1,
                  batchNumber: 1,
                  items: [{ id: 1, name: "Món ăn", price: 75000, quantity: 1 }],
                },
              ],
            })),
          );
        if (
          p.includes("/table-reservations") ||
          p.includes("/orders-online") ||
          p.includes("/orders-offline") ||
          p === "/api/admin/orders"
        )
          return p.includes("/orders-")
            ? raw({ content: [], totalElements: 0 })
            : respond({ content: [], totalElements: 0 });
        if (p.endsWith("/blog")) return raw({ version: 0, fields: {} });
        return respond([]);
      }
      if (u.hostname !== "127.0.0.1") return route.abort();
      return route.continue();
    });
    const go = async (screen) => {
      await page.goto(
        "http://127.0.0.1:5173/tests/ui/fixture.html?screen=" + screen,
      );
    };
    await go("admin-dashboard");
    await page.locator(".admin-revenue-col").first().waitFor();
    const positions = await page
      .locator(".admin-revenue-col")
      .evaluateAll((els) =>
        els.map((e) => ({
          x: e.getBoundingClientRect().x,
          y: e.getBoundingClientRect().y,
        })),
      );
    check(
      positions.length === 7 &&
        Math.max(...positions.map((p) => p.y)) -
          Math.min(...positions.map((p) => p.y)) <
          2,
      `${width} dashboard 7 ngày cùng hàng`,
    );
    await page.screenshot({
      path: `test-results/requested/dashboard-${width}.png`,
      fullPage: true,
    });
    await go("admin-reviews");
    await page.locator(".admin-review-food-grid>div").first().waitFor();
    const cards = await page
      .locator(".admin-review-food-grid>div")
      .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().toJSON()));
    if (width < 768)
      check(
        Math.abs(cards[0].y - cards[1].y) < 2 && cards[1].x > cards[0].x,
        `${width} đánh giá hai món một hàng`,
      );
    await page.locator(".admin-review-food-grid>div").first().click();
    await page.locator(".review-detail-sidebar").waitFor();
    if (width < 768)
      check(
        await page
          .locator(".review-detail-list")
          .evaluate(
            (e) =>
              e.getBoundingClientRect().top >=
              document
                .querySelector(".review-detail-sidebar")
                .getBoundingClientRect().bottom,
          ),
        `${width} bình luận nằm dưới món`,
      );
    await page.screenshot({
      path: `test-results/requested/review-${width}.png`,
      fullPage: true,
    });
    await Promise.all([
      page.waitForResponse((r) => r.url().includes("/admin/orders")),
      go("admin-orders"),
    ]);
    const order = requests.filter((r) => r.path === "/api/admin/orders").at(-1);
    check(
      order.params.minDate === today && order.params.maxDate === today,
      `${width} đơn admin mặc định hôm nay`,
    );
    await go("admin-vouchers");
    await page
      .getByRole("button", { name: "Thêm voucher", exact: true })
      .click();
    await page.getByRole("button", { name: "Tạo mã ngẫu nhiên" }).click();
    await page.waitForFunction(() =>
      document
        .querySelector('input[id$="voucherCode"]')
        ?.value.startsWith("JLER"),
    );
    const code = await page.locator('input[id$="voucherCode"]').inputValue();
    check(
      code !== "JLEREXISTING" && code.length === 12,
      `${width} sinh mã client khác mã đang có`,
    );
    await page.getByRole("button", { name: "Hủy", exact: true }).click();
    check(
      (await page
        .getByRole("button", { name: "Quảng cáo", exact: true })
        .count()) === 0,
      `${width} bỏ quảng cáo voucher`,
    );
    const reviewCalls = requests.filter(
      (r) => r.path === "/api/customer/review/1",
    ).length;
    await go("reviews");
    await page.waitForTimeout(100);
    check(
      requests.filter((r) => r.path === "/api/customer/review/1").length ===
        reviewCalls,
      `${width} không tải thêm bình luận khi đóng`,
    );
    await page.getByRole("button", { name: "Xem comment & đánh giá" }).click();
    await page.locator(".fd-review-card").nth(9).waitFor();
    check(
      (await page.locator(".fd-review-card").count()) === 10,
      `${width} lần đầu 10 bình luận`,
    );
    await page.getByRole("button", { name: "Tải thêm 10 đánh giá" }).click();
    await page.locator(".fd-review-card").nth(14).waitFor();
    check(
      (await page.locator(".fd-review-card").count()) === 15,
      `${width} tải tiếp trang 2`,
    );
    await go("staff-history");
    await page.locator(".sroh-order-card").first().waitFor();
    check(
      (await page.locator(".sroh-order-card").count()) === 5,
      `${width} lịch sử tại quầy phân trang 5 đơn`,
    );
    await page.locator(".sroh-order-card").first().click();
    await page.locator(".receipt-paper").waitFor();
    check(
      (await page.locator(".receipt-total").innerText()).includes("75.000"),
      `${width} hóa đơn chung đúng tiền`,
    );
    await go("staff");
    await page.locator(".str-table-card").first().waitFor();
    check(
      (await page
        .getByRole("button", { name: "↻ Làm mới", exact: true })
        .count()) === 1,
      `${width} một nút làm mới cạnh tìm kiếm`,
    );
    check(
      (await page.locator("#table-plan-date").count()) === 1,
      `${width} gộp bộ lọc lịch đặt bàn`,
    );
    check(
      await page
        .locator(".str-table-card")
        .first()
        .evaluate((e) => e.getBoundingClientRect().height < 180),
      `${width} thẻ bàn gọn`,
    );
    await page.screenshot({
      path: `test-results/requested/tables-${width}.png`,
      fullPage: true,
    });
    await go("home");
    await page.locator(".menu-item-card").first().waitFor();
    check(
      await page
        .locator(".menu-item-card.is-unavailable button.add")
        .isDisabled(),
      `${width} tạm hết khóa thêm giỏ`,
    );
    if (width < 768)
      check(
        await page
          .locator(".menu-item-card")
          .nth(1)
          .evaluate(
            (e) =>
              Math.abs(
                e.getBoundingClientRect().y -
                  document
                    .querySelector(".menu-item-card")
                    .getBoundingClientRect().y,
              ) < 2,
          ),
        `${width} home hai món một hàng`,
      );
    await page.screenshot({
      path: `test-results/requested/home-${width}.png`,
      fullPage: true,
    });
    await go("admin-print");
    await page.locator(".receipt-paper").waitFor();
    await page.getByLabel("Tên nhà hàng").fill("JLER TEST");
    await Promise.all([
      page.waitForResponse(
        (r) =>
          r.request().method() === "PUT" &&
          r.url().includes("/display-settings/receipt"),
      ),
      page.getByRole("button", { name: "Lưu mẫu in" }).click(),
    ]);
    check(settings.receipt.title === "JLER TEST", `${width} lưu cấu hình in`);
    check(
      errors.length === 0,
      `${width} không lỗi JavaScript: ${errors.join(";")}`,
    );
    await context.close();
  }
  console.log(`${checks} checks passed`);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
