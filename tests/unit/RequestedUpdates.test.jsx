import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import MenuItemCard from "../../src/components/customer/MenuItemCard";
import FoodReviews from "../../src/components/customer/FoodReviews";
import Receipt from "../../src/components/common/Receipt";
import NotificationPopup from "../../src/components/customer/NotificationPopup";
import reviewService from "../../src/services/customer/reviewService";
import { getDisplaySettings } from "../../src/services/displaySettings";

vi.mock("../../src/services/customer/reviewService", () => ({
  default: { getReviewByFood: vi.fn() },
}));
vi.mock("../../src/services/displaySettings", () => ({
  getDisplaySettings: vi.fn().mockResolvedValue({}),
}));
vi.mock("../../src/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("../../src/components/common/FoodImage", () => ({
  default: () => null,
}));
vi.mock("../../src/components/user/UserHeader", () => ({
  default: ({ description }) => <p>{description}</p>,
}));
vi.mock("antd", () => ({
  Popconfirm: ({ children }) => children,
  Modal: ({ open, children, onCancel }) =>
    open ? (
      <div role="dialog">
        <button onClick={onCancel}>Đóng quảng cáo</button>
        {children}
      </div>
    ) : null,
  Button: ({ children, onClick }) => (
    <button onClick={onClick}>{children}</button>
  ),
  message: { success: vi.fn(), info: vi.fn() },
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  sessionStorage.clear();
});
const page = (start, length = 10) => ({
  data: {
    data: {
      content: Array.from({ length }, (_, i) => ({
        id: start + i,
        username: "Khách " + (start + i),
        rating: 5,
        comment: "Bình luận " + (start + i),
      })),
      totalElements: 15,
    },
  },
});
describe("requested customer and receipt behavior", () => {
  it("keeps unavailable food visible and prevents adding it", () => {
    const add = vi.fn();
    render(
      <MenuItemCard
        item={{ id: 1, name: "Tạm hết thử", price: 10000, status: false }}
        onAdd={add}
      />,
    );
    const button = screen.getByRole("button", { name: "Tạm hết" });
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(add).not.toHaveBeenCalled();
    expect(screen.getByText("Tạm hết thử")).toBeTruthy();
  });
  it("keeps available food purchasable", () => {
    const add = vi.fn();
    render(
      <MenuItemCard
        item={{ id: 1, name: "Còn món", price: 10000, status: true }}
        onAdd={add}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào giỏ hàng" }));
    expect(add).toHaveBeenCalledTimes(1);
  });
  it("loads comments on demand and appends ten at a time", async () => {
    reviewService.getReviewByFood
      .mockResolvedValueOnce(page(1))
      .mockResolvedValueOnce(page(11, 5));
    render(<FoodReviews itemId={1} fallbackRating={4.5} isLoggedIn={false} />);
    expect(reviewService.getReviewByFood).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Xem comment & đánh giá" }),
    );
    await screen.findByText("Bình luận 10");
    expect(document.querySelectorAll(".fd-review-card").length).toBe(10);
    expect(reviewService.getReviewByFood).toHaveBeenLastCalledWith(1, {
      page: 0,
      size: 10,
      sort: "id,desc",
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Tải thêm 10 đánh giá" }),
    );
    await screen.findByText("Bình luận 15");
    expect(document.querySelectorAll(".fd-review-card").length).toBe(15);
    expect(reviewService.getReviewByFood).toHaveBeenLastCalledWith(1, {
      page: 1,
      size: 10,
      sort: "id,desc",
    });
    expect(
      screen.queryByRole("button", { name: "Tải thêm 10 đánh giá" }),
    ).toBeNull();
    expect(screen.getByText("4.5")).toBeTruthy();
  });
  it("requests global rating sorting from the API", async () => {
    reviewService.getReviewByFood.mockResolvedValue(page(1));
    render(<FoodReviews itemId={1} isLoggedIn={false} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Xem comment & đánh giá" }),
    );
    await screen.findByText("Bình luận 1");
    fireEvent.click(screen.getByRole("button", { name: "Điểm cao" }));
    await waitFor(() =>
      expect(reviewService.getReviewByFood).toHaveBeenLastCalledWith(1, {
        page: 0,
        size: 10,
        sort: "rating,desc",
      }),
    );
  });
  it("uses one bill and subtracts online discount once", async () => {
    getDisplaySettings.mockResolvedValue({
      title: "JLER",
      footer: "Hẹn gặp lại",
    });
    render(
      <Receipt
        record={{
          orderCode: "ONLINE1",
          totalPrice: 100000,
          discount: 25000,
          items: [{ foodName: "Món thử", price: 100000, quantity: 1 }],
        }}
      />,
    );
    await screen.findByText("JLER");
    expect(document.querySelector(".receipt-total").textContent).toContain(
      "75.000",
    );
    expect(screen.getByText("Món thử x1")).toBeTruthy();
  });
  it("normalizes customer quantity and final total", async () => {
    render(
      <Receipt
        record={{
          orderCode: "CUS1",
          subtotal: 100000,
          total: 75000,
          discount: 25000,
          payment_method: "COD",
          items: [{ name: "Món thử", price: 50000, qty: 2 }],
        }}
      />,
    );
    await act(async () => {});
    expect(document.querySelector(".receipt-total").textContent).toContain(
      "75.000",
    );
    expect(screen.getByText("Món thử x2")).toBeTruthy();
    expect(screen.getByText("Tiền mặt (COD)")).toBeTruthy();
  });
  it("combines table batches into the same receipt", async () => {
    render(
      <Receipt
        record={{
          billNo: "TABLE1",
          tableName: "Bàn 01",
          totalAmount: 150000,
          batches: [
            { items: [{ name: "Món A", price: 75000, quantity: 1 }] },
            { items: [{ name: "Món B", price: 75000, quantity: 1 }] },
          ],
        }}
      />,
    );
    await act(async () => {});
    expect(screen.getByText("Món A x1")).toBeTruthy();
    expect(screen.getByText("Món B x1")).toBeTruthy();
    expect(document.querySelector(".receipt-total").textContent).toContain(
      "150.000",
    );
  });
  it("shows notification only to logged in customers and allows dismissal", async () => {
    getDisplaySettings.mockResolvedValue({
      enabled: true,
      title: "Thông báo",
      content: "Giảm 25%",
      revision: 1,
    });
    const { rerender } = render(<NotificationPopup isLoggedIn={false} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<NotificationPopup isLoggedIn />);
    await screen.findByText("Giảm 25%");
    fireEvent.click(screen.getByRole("button", { name: "Đóng quảng cáo" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(sessionStorage.getItem("notification-session-1")).toBe("1");
  });
});
it("keeps dismissed notifications hidden on reload and shows a new revision or login session", async () => {
  getDisplaySettings.mockResolvedValue({
    enabled: true,
    content: "Thông báo mới",
    revision: "one",
  });
  sessionStorage.setItem("notification-session-one", "1");
  let view = render(<NotificationPopup isLoggedIn />);
  await act(async () => {});
  expect(screen.queryByRole("dialog")).toBeNull();
  view.unmount();
  getDisplaySettings.mockResolvedValue({
    enabled: true,
    content: "Thông báo mới",
    revision: "two",
  });
  view = render(<NotificationPopup isLoggedIn />);
  await screen.findByText("Thông báo mới");
  view.unmount();
  sessionStorage.setItem("notification-session-two", "1");
  sessionStorage.setItem("promotion-login", "next-login");
  view = render(<NotificationPopup isLoggedIn />);
  await screen.findByText("Thông báo mới");
  view.unmount();
});
