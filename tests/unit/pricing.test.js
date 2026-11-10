import { describe, expect, it } from "vitest";
import { calculateDiscount } from "../../src/utils/pricing";
import { normalizeReceipt, tableSessionReceipt } from "../../src/utils/receipt";

describe("shared pricing", () => {
  it.each([
    [100000, "AMOUNT", 25000, 25000, 75000],
    [100000, "PERCENT", 25, 25000, 75000],
    [99999, "PERCENT", 12.5, 12500, 87499],
    [100000, "PERCENT", 100, 100000, 0],
  ])("calculates %s %s %s", (subtotal, type, value, discount, total) =>
    expect(calculateDiscount(subtotal, type, value)).toEqual({
      subtotal,
      discount,
      total,
    }),
  );
  it.each([-1, 101, NaN, Infinity])("rejects invalid percentages %s", (value) =>
    expect(calculateDiscount(100000, "PERCENT", value)).toBeNull(),
  );
  it("keeps table discount in the shared receipt", () => {
    const receipt = normalizeReceipt(
      tableSessionReceipt({
        orderCode: "TB01",
        subtotal: 100000,
        totalAmount: 75000,
        discount: 25000,
        discountType: "PERCENT",
        discountValue: 25,
        paymentMethod: "TRANSFER",
        batches: [],
      }),
    );
    expect(receipt.total).toBe(75000);
    expect(receipt.discount).toBe(25000);
    expect(receipt.paymentLabel).toBe("Chuyển khoản");
  });
});
