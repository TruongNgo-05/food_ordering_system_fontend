import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../..", import.meta.url));
const outputDir = join(root, "test-results", "updates");
mkdirSync(outputDir, { recursive: true });
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5173"],
  { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
);
let browser,
  currentPage,
  checks = 0;
const check = (ok, label) => {
  assert.ok(ok, label);
  checks++;
  console.log("PASS " + label);
};
const tiny = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGM4ucIHAAP7Ab4FFkCsAAAAAElFTkSuQmCC",
  "base64",
);
try {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => {
      if (d.toString().includes("Local:")) resolve();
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
    const page = await context.newPage();
    currentPage = page;
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let document = { version: 1, fields: {} },
      failRegions = false;
    const cors = {
      "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "content-type,authorization",
    };
    const provinces = [
      { code: 1, name: "Thành phố Hà Nội" },
      { code: 79, name: "Thành phố Hồ Chí Minh" },
    ];
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        path = url.pathname;
      if (url.hostname === "provinces.open-api.vn") {
        if (failRegions)
          return route.fulfill({
            status: 503,
            body: "unavailable",
            headers: { "Access-Control-Allow-Origin": "*" },
          });
        let data = provinces;
        if (path.includes("/p/1"))
          data = {
            code: 1,
            name: "Thành phố Hà Nội",
            districts: [{ code: 1, name: "Quận Ba Đình" }],
            wards: [{ code: 4, name: "Phường Hai Bà Trưng" }],
          };
        if (path.includes("/p/79"))
          data = {
            code: 79,
            name: "Thành phố Hồ Chí Minh",
            wards: [{ code: 5, name: "Phường Sài Gòn" }],
          };
        if (path.includes("/d/1"))
          data = { code: 1, wards: [{ code: 4, name: "Phường Điện Biên" }] };
        return route.fulfill({
          json: data,
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      }
      if (path.startsWith("/uploads/"))
        return route.fulfill({ body: tiny, contentType: "image/png" });
      if (url.hostname !== "127.0.0.1" && !path.startsWith("/api/"))
        return route.abort();
      if (!path.startsWith("/api/")) return route.continue();
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers: cors });
      const respond = (data) =>
        route.fulfill({ json: { data }, headers: cors });
      if (path.endsWith("/blog")) {
        if (req.method() === "PUT")
          document = { ...JSON.parse(req.postData()), version: 2 };
        return route.fulfill({ json: document, headers: cors });
      }
      if (path === "/api/admin/media/images")
        return respond({
          url: `/uploads/${url.searchParams.get("folder")}/selected.png`,
        });
      if (path === "/api/users/table-test")
        return respond([
          { tableNumber: "T01", qrCode: "/uploads/qrcodes/T01.png" },
        ]);
      if (path === "/api/admin/table")
        return respond(
          req.method() === "GET"
            ? {
                content: [{ id: 1, tableNumber: "T01", capacity: 4 }],
                totalElements: 1,
              }
            : { id: 2, ...JSON.parse(req.postData() || "{}") },
        );
      if (path === "/api/admin/banner")
        return respond(
          req.method() === "GET"
            ? { content: [], totalElements: 0 }
            : { id: 1, ...JSON.parse(req.postData() || "{}") },
        );
      if (path === "/api/customer/address")
        return respond(
          req.method() === "GET"
            ? [
                {
                  id: 1,
                  receiverName: "Nguyễn Văn A",
                  receiverPhone: "0912345678",
                  address: "12 Phố Huế, Phường Hai Bà Trưng, Thành phố Hà Nội",
                  isDefault: true,
                },
              ]
            : { id: 2, ...JSON.parse(req.postData() || "{}") },
        );
      if (path.startsWith("/api/customer/address/"))
        return respond({ id: 1, ...JSON.parse(req.postData() || "{}") });
      if (path.includes("/orders-online") || path.includes("/orders-offline"))
        return route.fulfill({
          json: { content: [], totalElements: 0 },
          headers: cors,
        });
      if (path.includes("/table-sessions/history")) return respond([]);
      if (
        path.includes("/food-review") ||
        path.includes("/table-reservations") ||
        path.endsWith("/orders") ||
        path.includes("/categories") ||
        path.includes("/foods")
      )
        return respond({ content: [], totalElements: 0 });
      return respond([]);
    });
    const goto = async (screen) => {
      await page.goto(
        `http://127.0.0.1:5173/tests/ui/fixture.html?screen=${screen}&loggedIn=true`,
      );
      await page.waitForTimeout(700);
    };
    const sameRow = async (selector, label) => {
      const boxes = await page
        .locator(selector)
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().y));
      check(
        boxes.length > 1 && Math.max(...boxes) - Math.min(...boxes) < 2,
        label,
      );
    };

    if (process.env.TABLE_ONLY) {
      await goto("admin-tables");
      await page.getByRole("button", { name: /Thêm bàn/ }).click();
      check(
        (await page.getByLabel("Mã bàn", { exact: true }).inputValue()) ===
          "T02",
        `existing table list prefills T02 ${width}`,
      );
      await page.getByLabel("Mã bàn", { exact: true }).fill("BAN-TUY-CHON");
      await page.getByLabel("Số người tối đa").fill("4");
      const created = page.waitForRequest(
        (r) =>
          r.method() === "POST" &&
          new URL(r.url()).pathname === "/api/admin/table",
      );
      await page.locator(".ant-modal-footer .ant-btn-primary").click();
      check(
        JSON.parse((await created).postData()).tableNumber === "BAN-TUY-CHON",
        `existing create API receives edited code ${width}`,
      );
      check(errors.length === 0, `table form no runtime errors ${width}`);
      await context.close();
      continue;
    }
    for (const screen of ["staff-online", "staff-bookings", "admin-orders"]) {
      await goto(screen);
      await sameRow(
        ".console-date-row>*",
        `${screen} search/from/to same row ${width}`,
      );
      if (screen.startsWith("staff")) {
        const row = await page.locator(".console-date-row").boundingBox(),
          status = await page.locator(".console-filter-status").boundingBox();
        check(
          width > 768
            ? Math.abs(row.y - status.y) < 2
            : status.y >= row.y + row.height,
          `${screen} status placement ${width}`,
        );
      }
      check(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${screen} no page overflow ${width}`,
      );
      await page.screenshot({
        path: `${outputDir}/${screen}-${width}.png`,
        fullPage: true,
      });
    }
    await goto("staff-history");
    await sameRow(
      ".sroh-filter-bar>*",
      `restaurant order search/filter same row ${width}`,
    );
    await goto("admin-reviews");
    await page.waitForTimeout(400);
    await sameRow(
      ".admin-review-filter>div:not(.filter-divider)",
      `reviews category and search same row ${width}`,
    );
    await goto("hero-fallback");
    check(
      await page.locator(".customer-hero").isVisible(),
      `hero exists with empty backend data ${width}`,
    );
    const background = await page
      .locator(".customer-hero-slide")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    check(
      background.includes("restaurant-hero"),
      `hero uses bundled photo ${width}`,
    );
    check(
      await page.getByRole("button", { name: "Xem Thực Đơn" }).isVisible(),
      `fallback has menu action ${width}`,
    );
    const heroBox = await page.locator(".customer-hero-content").boundingBox();
    check(
      heroBox.x >= 0 && heroBox.x + heroBox.width <= width + 1,
      `hero copy stays inside screen ${width}`,
    );
    await page.waitForTimeout(700);
    await page.screenshot({
      path: `${outputDir}/hero-fallback-${width}.png`,
      fullPage: true,
    });
    await goto("address");
    await page.getByRole("button", { name: /Thêm địa chỉ mới/ }).click();
    await page.getByRole("textbox", { name: "Người nhận" }).fill("Trường");
    await page
      .getByRole("textbox", { name: "Số điện thoại" })
      .fill("0912345678");
    await page.getByRole("combobox", { name: "Tỉnh / Thành phố" }).click();
    await page
      .locator(".ant-select-dropdown:visible .ant-select-item-option")
      .filter({ hasText: "Thành phố Hà Nội" })
      .click();
    await page.getByRole("combobox", { name: "Phường / Xã" }).click();
    await page
      .locator(".ant-select-dropdown:visible .ant-select-item-option")
      .filter({ hasText: "Phường Hai Bà Trưng" })
      .click();
    await page
      .getByRole("textbox", { name: "Địa chỉ chi tiết" })
      .fill("99 Phố Huế");
    await page.screenshot({
      path: `${outputDir}/address-regions-${width}.png`,
      fullPage: true,
    });
    let addressRequest = page.waitForRequest(
      (r) => r.method() === "POST" && r.url().endsWith("/customer/address"),
    );
    await page.getByRole("button", { name: "Lưu và dùng địa chỉ" }).click();
    let payload = JSON.parse((await addressRequest).postData());
    check(
      payload.address === "99 Phố Huế, Phường Hai Bà Trưng, Thành phố Hà Nội",
      `current region API composes full address ${width}`,
    );
    await goto("address");
    await page.getByRole("button", { name: /Thêm địa chỉ mới/ }).click();
    await page.getByRole("textbox", { name: "Người nhận" }).fill("Trường");
    await page
      .getByRole("textbox", { name: "Số điện thoại" })
      .fill("0912345678");
    await page
      .getByRole("radio", { name: "Địa chỉ cũ (có quận/huyện)" })
      .check();
    await page.getByRole("combobox", { name: "Tỉnh / Thành phố" }).click();
    await page
      .locator(".ant-select-dropdown:visible .ant-select-item-option")
      .filter({ hasText: "Thành phố Hà Nội" })
      .click();
    await page.getByRole("combobox", { name: "Quận / Huyện" }).click();
    await page
      .locator(".ant-select-dropdown:visible .ant-select-item-option")
      .filter({ hasText: "Quận Ba Đình" })
      .click();
    await page.getByRole("combobox", { name: "Phường / Xã" }).click();
    await page
      .locator(".ant-select-dropdown:visible .ant-select-item-option")
      .filter({ hasText: "Phường Điện Biên" })
      .click();
    await page
      .getByRole("textbox", { name: "Địa chỉ chi tiết" })
      .fill("10 Hoàng Diệu");
    addressRequest = page.waitForRequest(
      (r) => r.method() === "POST" && r.url().endsWith("/customer/address"),
    );
    await page.getByRole("button", { name: "Lưu và dùng địa chỉ" }).click();
    payload = JSON.parse((await addressRequest).postData());
    check(
      payload.address.includes(
        "Phường Điện Biên, Quận Ba Đình, Thành phố Hà Nội",
      ),
      `legacy province/district/ward cascade ${width}`,
    );
    await goto("admin-banners");
    await page.getByRole("button", { name: /Thêm banner/ }).click();
    await page.getByLabel("Tiêu đề", { exact: true }).fill("Banner mới");
    await page.getByLabel("Mô tả", { exact: true }).fill("Ưu đãi nhà hàng");
    const upload = page.waitForRequest(
      (r) => r.method() === "POST" && r.url().includes("/admin/media/images"),
    );
    await page.locator("input[type=file]").setInputFiles({
      name: "from-laptop.png",
      mimeType: "image/png",
      buffer: tiny,
    });
    const uploaded = await upload;
    check(
      uploaded.postDataBuffer().includes(Buffer.from("from-laptop.png")),
      `banner sends selected laptop file ${width}`,
    );
    await page.waitForTimeout(300);
    const created = page.waitForRequest(
      (r) =>
        r.method() === "POST" &&
        new URL(r.url()).pathname === "/api/admin/banner",
    );
    await page.locator(".ant-modal-footer .ant-btn-primary").click();
    const banner = JSON.parse((await created).postData());
    check(
      banner.imageUrl === "/uploads/banners/selected.png",
      `banner save uses uploaded URL ${width}`,
    );
    await goto("admin-tables");
    await page.getByRole("button", { name: /Thêm bàn/ }).click();
    check(
      (await page.getByLabel("Mã bàn", { exact: true }).inputValue()) === "T02",
      `suggested next table code ${width}`,
    );
    await page.getByLabel("Mã bàn", { exact: true }).fill("T09");
    await page.getByLabel("Số người tối đa").fill("4");
    const tableCreated = page.waitForRequest(
      (r) =>
        r.method() === "POST" &&
        new URL(r.url()).pathname === "/api/admin/table",
    );
    await page.locator(".ant-modal-footer .ant-btn-primary").click();
    const tablePayload = JSON.parse((await tableCreated).postData());
    check(
      tablePayload.tableNumber === "T09",
      `suggested code remains editable ${width}`,
    );
    await goto("admin-blog");
    await page
      .getByRole("button", { name: "Chỉnh sửa Blog", exact: true })
      .click();
    await page
      .getByRole("textbox", { name: "Tên thương hiệu header", exact: true })
      .fill("TRUONG RESTAURANT");
    await page
      .getByRole("textbox", { name: "Địa chỉ nhà hàng", exact: true })
      .fill("99 Phố Huế, Hà Nội");
    const frame = page.frameLocator(".blog-preview-wrapper iframe");
    await page.waitForTimeout(400);
    check(
      (await frame.locator(".header-brand .brand-logo__main").innerText()) ===
        "TRUONG RESTAURANT",
      `blog header branding preview ${width}`,
    );
    check(
      (await frame.locator(".app-footer .brand-logo__main").innerText()) ===
        "JLER",
      `footer logo stays unchanged ${width}`,
    );
    check(
      (
        await frame.locator(".blog_location-map iframe").getAttribute("src")
      ).includes(encodeURIComponent("99 Phố Huế, Hà Nội")),
      `map follows edited address ${width}`,
    );

    const logoUpload = page.waitForRequest(
      (r) => r.method() === "POST" && r.url().includes("/admin/media/images"),
    );
    await page.locator(".blog-settings-panel input[type=file]").setInputFiles({
      name: "header-logo.png",
      mimeType: "image/png",
      buffer: tiny,
    });
    check(
      new URL((await logoUpload).url()).searchParams.get("folder") === "logos",
      `header logo image uses logo upload ${width}`,
    );
    await page.waitForTimeout(400);
    check(
      (
        await frame
          .locator(".header-brand .brand-logo__image")
          .getAttribute("src")
      ).includes("/uploads/logos/selected.png"),
      `uploaded logo appears only on header ${width}`,
    );
    check(
      (await frame.locator(".app-footer .brand-logo__image").count()) === 0,
      `footer retains text logo after image upload ${width}`,
    );
    await page.getByRole("button", { name: "Xem trước", exact: true }).click();
    const published = page.waitForRequest(
      (r) => r.method() === "PUT" && r.url().endsWith("/admin/blog"),
    );
    await page.getByRole("button", { name: "Lưu và cập nhật Blog" }).click();
    const blogPayload = JSON.parse((await published).postData());
    check(
      blogPayload.fields["header.brandMain"] === "TRUONG RESTAURANT" &&
        blogPayload.fields["header.logoUrl"] ===
          "/uploads/logos/selected.png" &&
        blogPayload.fields["location.address"] === "99 Phố Huế, Hà Nội",
      `blog publishes brand and address ${width}`,
    );
    check(
      errors.length === 0,
      `new screens have no runtime errors ${width}: ${errors.join(";")}`,
    );
    await context.close();
  }
  console.log("TOTAL " + checks);
} catch (error) {
  await currentPage?.screenshot({
    path: join(outputDir, "failure.png"),
    fullPage: true,
  });
  throw error;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
