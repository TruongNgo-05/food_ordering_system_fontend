import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import TableOrder from "../../src/pages/user/TableOrder";
import { getCategories } from "../../src/services/userService";
import tableService from "../../src/services/user/tableService";
import { toast } from "react-toastify";

vi.mock("../../src/services/user/tableService", () => ({
  default: { menuTable: vi.fn(), orderTable: vi.fn() },
}));
vi.mock("../../src/services/userService", () => ({
  getCategories: vi.fn().mockResolvedValue({ data: { data: { content: [] } } }),
}));
vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn(), warning: vi.fn() },
}));
vi.mock("antd", () => ({
  Modal: ({ open, children }) =>
    open ? <div role="dialog">{children}</div> : null,
}));
vi.mock("../../src/layouts/Footer", () => ({ default: () => null }));
vi.mock("../../src/components/user/UserHeader", () => ({
  default: () => null,
}));
vi.mock("../../src/components/common/CustomerSearch", () => ({
  default: () => null,
}));
vi.mock("../../src/components/common/Categories", () => ({
  default: () => null,
}));
vi.mock("../../src/components/common/FoodImage", () => ({
  default: () => null,
}));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
  localStorage.clear();
});
async function openConfirmation() {
  getCategories.mockResolvedValue({ data: { data: { content: [] } } });
  tableService.menuTable.mockResolvedValue({
    data: {
      table: { tableNumber: "T01" },
      foods: [{ id: 1, name: "Món thử", price: 10000 }],
    },
  });
  render(
    <MemoryRouter initialEntries={["/table-order?table=T01"]}>
      <TableOrder />
    </MemoryRouter>,
  );
  await screen.findByText("Món thử");
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: "+" }));
  fireEvent.click(screen.getByRole("button", { name: /Giỏ hàng/ }));
  fireEvent.click(screen.getByRole("button", { name: /Gửi gọi món/ }));
}
describe("table order outcomes", () => {
  it("unopened table reports once, closes modal, keeps items for explicit retry", async () => {
    const error = {
      response: {
        data: { message: "Nhân viên cần mở phiên bàn trước khi gọi món" },
      },
    };
    tableService.orderTable.mockRejectedValue(error);
    vi.spyOn(console, "error").mockImplementation(() => {});
    await openConfirmation();
    for (let i = 0; i < 5; i++)
      await act(async () => vi.advanceTimersByTime(1000));
    expect(tableService.orderTable).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledExactlyOnceWith(
      error.response.data.message,
    );
    expect(screen.queryByText("Xác nhận đặt hàng")).toBeNull();
    expect(screen.getByRole("button", { name: "Giỏ hàng (1)" })).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(15000));
    expect(tableService.orderTable).toHaveBeenCalledTimes(1);
  });
  it("manual confirmation sends once and closes on success", async () => {
    tableService.orderTable.mockResolvedValue({
      data: { data: { orderCode: "ORDTEST" } },
    });
    await openConfirmation();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: /Đặt ngay/ })),
    );
    expect(tableService.orderTable).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledExactlyOnceWith("Gọi món thành công");
    expect(screen.queryByText("Xác nhận đặt hàng")).toBeNull();
    expect(screen.getByRole("button", { name: "Giỏ hàng (0)" })).toBeTruthy();
  });
});

it("unavailable QR food has a centered notice without quantity buttons", async () => {
  tableService.menuTable.mockResolvedValue({
    data: {
      table: { tableNumber: "T01" },
      foods: [{ id: 2, name: "Món hết", price: 10000, status: false }],
    },
  });
  render(
    <MemoryRouter initialEntries={["/table-order?table=T01"]}>
      <TableOrder />
    </MemoryRouter>,
  );
  await screen.findByText("Món hết");
  expect(screen.getByText("Tạm hết")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "+" })).toBeNull();
  expect(screen.queryByRole("button", { name: "−" })).toBeNull();
  expect(document.querySelector(".table-order-sticky-context")).toBeTruthy();
});
