import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import StaffTableRestaurant from "../../src/pages/staff/StaffTableRestaurant";
import tableService from "../../src/services/staff/tablesStaffService";

vi.mock("../../src/services/staff/tablesStaffService", () => ({
  default: {
    getAllTableStaff: vi.fn(),
    getSession: vi.fn(),
    checkoutTable: vi.fn(),
  },
}));
vi.mock("../../src/services/sepayService", () => ({
  default: {
    getPaymentStatus: vi
      .fn()
      .mockResolvedValue({ data: { paymentStatus: "PENDING" } }),
  },
}));
vi.mock("../../src/components/common/StatsCards", () => ({
  default: () => null,
}));
vi.mock("../../src/components/user/UserHeader", () => ({
  default: () => null,
}));
vi.mock("../../src/components/modal/staff/StaffTableOrderModal", () => ({
  default: () => null,
}));
vi.mock("../../src/components/common/Receipt", () => ({
  default: ({ record }) => <p data-testid="bill">{record.totalAmount}</p>,
}));
vi.mock("antd", () => ({
  Image: (props) => <img {...props} />,
  Input: (props) => <input {...props} />,
  Select: ({ value, onChange, options, ...props }) => (
    <select
      {...props}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
  InputNumber: ({ value, onChange, addonAfter: _addonAfter, ...props }) => (
    <input
      {...props}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  ),
  message: { error: vi.fn(), warning: vi.fn(), success: vi.fn() },
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const session = {
  id: 10,
  status: "ACTIVE",
  orderId: 100,
  orderCode: "TB001",
  tableId: 1,
  tableNumber: "01",
  subtotal: 100000,
  totalAmount: 100000,
  batches: [
    {
      id: 1,
      batchNumber: 1,
      items: [{ id: 1, name: "Cơm", price: 50000, quantity: 2 }],
    },
  ],
};
async function openPayment() {
  tableService.getAllTableStaff.mockResolvedValue({
    data: {
      data: [
        { id: 1, tableNumber: "01", capacity: 4, currentSession: session },
      ],
    },
  });
  tableService.getSession.mockResolvedValue({ data: { data: session } });
  render(<StaffTableRestaurant />);
  fireEvent.click(await screen.findByRole("button", { name: /Thanh Toán/ }));
  await screen.findByText("Giảm trực tiếp tại cửa hàng");
}
it("staff can pay the reduced cash total, and the request has no voucher", async () => {
  await openPayment();
  fireEvent.change(screen.getByLabelText("Giá trị giảm giá"), {
    target: { value: "20000" },
  });
  fireEvent.change(screen.getByLabelText("Tiền khách đưa"), {
    target: { value: "80000" },
  });
  tableService.checkoutTable.mockResolvedValue({
    data: {
      data: {
        ...session,
        status: "CLOSED",
        discount: 20000,
        totalAmount: 80000,
      },
    },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /Xác nhận thanh toán tiền mặt/ }),
  );
  await screen.findByTestId("bill");
  expect(tableService.checkoutTable).toHaveBeenCalledWith(
    "1",
    expect.objectContaining({
      discountType: "AMOUNT",
      discountValue: 20000,
      cashReceived: 80000,
    }),
  );
  expect(tableService.checkoutTable.mock.calls[0][1]).not.toHaveProperty(
    "voucherCode",
  );
});
it("percentage is sent before making a QR and discount controls lock afterwards", async () => {
  await openPayment();
  fireEvent.change(screen.getByLabelText("Hình thức giảm giá"), {
    target: { value: "PERCENT" },
  });
  fireEvent.change(screen.getByLabelText("Giá trị giảm giá"), {
    target: { value: "25" },
  });
  tableService.checkoutTable.mockResolvedValue({
    data: {
      data: {
        ...session,
        status: "CHECKOUT",
        discountType: "PERCENT",
        discountValue: 25,
        discount: 25000,
        totalAmount: 75000,
      },
    },
  });
  fireEvent.click(
    screen.getByRole("radio", { name: /Chuyển khoản ngân hàng/ }),
  );
  await screen.findByText(
    "Đã tạo QR: mức giảm được khóa cho phiên thanh toán này.",
  );
  expect(tableService.checkoutTable).toHaveBeenCalledWith(
    "1",
    expect.objectContaining({
      discountType: "PERCENT",
      discountValue: 25,
      paymentMethod: "TRANSFER",
    }),
  );
  expect(screen.getByLabelText("Giá trị giảm giá").disabled).toBe(true);
});
