import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VoucherSection from "../../src/components/customer/cart/VoucherSection";

describe("VoucherSection", () => {
  it("shows the voucher input only after the customer opens it", () => {
    render(
      <VoucherSection
        voucherInput=""
        voucherError=""
        voucherResult={null}
        onVoucherInputChange={vi.fn()}
        onApplyVoucher={vi.fn()}
        onRemoveVoucher={vi.fn()}
      />,
    );

    expect(screen.queryByPlaceholderText("Nhập mã voucher...")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Có mã ưu đãi ?" }));

    expect(screen.getByPlaceholderText("Nhập mã voucher...")).toBeTruthy();
  });
});
