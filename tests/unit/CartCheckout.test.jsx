import { StrictMode } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cart from "../../src/pages/customer/Cart";
import cartService from "../../src/services/customer/cartService";
import voucherService from "../../src/services/customer/voucherService";
import orderService from "../../src/services/customer/orderService";
import sepayService from "../../src/services/sepayService";
import { toast } from "react-toastify";

const { loadCart } = vi.hoisted(() => ({
  loadCart: vi.fn().mockResolvedValue(),
}));
vi.mock("../../src/hooks/useCustomerData", () => ({
  useCustomerData: () => ({ loadCart }),
}));
vi.mock("../../src/hooks/useAuth", () => ({
  useAuth: () => ({ isLoggedIn: true }),
}));
vi.mock("../../src/services/customer/cartService", () => ({
  default: { getCart: vi.fn() },
}));
vi.mock("../../src/services/customer/voucherService", () => ({
  default: { checkVoucher: vi.fn() },
}));
vi.mock("../../src/services/customer/orderService", () => ({
  default: { orderOnLine: vi.fn() },
}));
vi.mock("../../src/services/sepayService", () => ({
  default: { getPaymentStatus: vi.fn(), deletePendingOrder: vi.fn() },
}));
vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn(), warning: vi.fn() },
}));
vi.mock("antd", () => ({
  Modal: ({ open, children }) =>
    open ? <div role="dialog">{children}</div> : null,
}));
vi.mock("../../src/components/common/FoodImage", () => ({
  default: () => null,
}));
vi.mock("../../src/components/user/UserHeader", () => ({
  default: () => null,
}));
vi.mock("../../src/components/customer/DeliveryAddressModal", () => ({
  default: ({ open, onSave }) =>
    open ? (
      <button onClick={() => onSave({ id: 1, address: "Hà Nội" })}>
        Lưu địa chỉ thử
      </button>
    ) : null,
}));
vi.mock("../../src/components/customer/cart/OrderSummarySection", () => ({
  default: ({ onPlaceOrder }) => (
    <button onClick={onPlaceOrder}>Tạo đơn thử</button>
  ),
}));
vi.mock("../../src/components/customer/cart/PaymentMethodSection", () => ({
  default: ({ onChangePayMethod }) => (
    <button onClick={() => onChangePayMethod("ONLINE")}>Chọn online thử</button>
  ),
}));
vi.mock("../../src/components/customer/cart/VoucherSection", () => ({
  default: () => null,
}));
vi.mock("../../src/components/customer/PaymentQrModal", () => ({
  default: ({ open, countdown, onCancel }) =>
    open ? (
      <div>
        <span>QR còn {countdown}</span>
        <button onClick={onCancel}>Đóng QR thử</button>
      </div>
    ) : null,
}));
beforeEach(() => {
  cartService.getCart.mockResolvedValue({
    data: {
      data: {
        items: [{ itemId: 1, foodName: "Món thử", price: 10000, quantity: 1 }],
      },
    },
  });
  voucherService.checkVoucher.mockResolvedValue({
    data: { data: { totalPrice: 10000, totalAfter: 10000, discount: 0 } },
  });
  sepayService.getPaymentStatus.mockResolvedValue({
    data: { paymentStatus: "PENDING" },
  });
  sepayService.deletePendingOrder.mockResolvedValue({});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});
const tick = async (n) => {
  for (let i = 0; i < n; i++)
    await act(async () => vi.advanceTimersByTime(1000));
};
async function start(online = false) {
  render(
    <StrictMode>
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    </StrictMode>,
  );
  await screen.findByText("Món thử");
  fireEvent.click(screen.getByText("Chọn địa chỉ giao hàng"));
  fireEvent.click(screen.getByText("Lưu địa chỉ thử"));
  if (online) fireEvent.click(screen.getByText("Chọn online thử"));
  vi.useFakeTimers();
  fireEvent.click(screen.getByText("Tạo đơn thử"));
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: /Đặt ngay/ })),
  );
}
describe("checkout failure and QR lifecycle", () => {
  it("online checkout failure closes confirmation and does not auto retry", async () => {
    orderService.orderOnLine.mockRejectedValue({
      response: { data: { message: "Không thể tạo đơn thử" } },
    });
    await start();
    expect(orderService.orderOnLine).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledExactlyOnceWith(
      "Không thể tạo đơn thử",
    );
    expect(screen.queryByText("Xác nhận đặt hàng")).toBeNull();
    await tick(12);
    expect(orderService.orderOnLine).toHaveBeenCalledTimes(1);
  });
  it("QR expiration cancels and notifies only once under StrictMode", async () => {
    orderService.orderOnLine.mockResolvedValue({
      data: {
        data: { orderCode: "ORDQR1", paymentUrl: "qr", totalPrice: 10000 },
      },
    });
    await start(true);
    expect(screen.getByText("QR còn 60")).toBeTruthy();
    await tick(75);
    expect(sepayService.deletePendingOrder).toHaveBeenCalledExactlyOnceWith(
      "ORDQR1",
    );
    expect(toast.warning).toHaveBeenCalledExactlyOnceWith("Mã QR đã hết hạn");
    expect(screen.queryByText(/QR còn/)).toBeNull();
  });
  it("slow payment polling cannot overlap or notify after closing QR", async () => {
    let resolve;
    sepayService.getPaymentStatus.mockImplementation(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    );
    orderService.orderOnLine.mockResolvedValue({
      data: {
        data: { orderCode: "ORDQR2", paymentUrl: "qr", totalPrice: 10000 },
      },
    });
    await start(true);
    await tick(8);
    expect(sepayService.getPaymentStatus).toHaveBeenCalledTimes(1);
    await act(async () => fireEvent.click(screen.getByText("Đóng QR thử")));
    toast.success.mockClear();
    await act(async () => resolve({ data: { paymentStatus: "PAID" } }));
    expect(toast.success).not.toHaveBeenCalled();
    expect(screen.queryByText(/QR còn/)).toBeNull();
  });
  it("payment success stops polling and expiry", async () => {
    sepayService.getPaymentStatus.mockResolvedValue({
      data: { paymentStatus: "PAID" },
    });
    orderService.orderOnLine.mockResolvedValue({
      data: {
        data: { orderCode: "ORDQR3", paymentUrl: "qr", totalPrice: 10000 },
      },
    });
    await start(true);
    toast.success.mockClear();
    await tick(75);
    expect(toast.success).toHaveBeenCalledExactlyOnceWith(
      "Thanh toán thành công",
    );
    expect(sepayService.deletePendingOrder).not.toHaveBeenCalled();
    expect(sepayService.getPaymentStatus).toHaveBeenCalledTimes(1);
  });
});
