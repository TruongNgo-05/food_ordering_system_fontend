export const DISCOUNT_OPTIONS = [
  { value: "AMOUNT", label: "Giảm số tiền" },
  { value: "PERCENT", label: "Giảm phần trăm" },
];

export function calculateDiscount(subtotal, type = "AMOUNT", value = 0) {
  const amount = Number(value ?? 0);
  const gross = Number(subtotal ?? 0);
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    !Number.isFinite(gross) ||
    gross < 0 ||
    !["AMOUNT", "PERCENT"].includes(type) ||
    (type === "PERCENT" && amount > 100)
  ) {
    return null;
  }
  const discount = Math.min(
    gross,
    Math.round(type === "PERCENT" ? (gross * amount) / 100 : amount),
  );
  return { subtotal: gross, discount, total: gross - discount };
}

export const formatVND = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    Number(value ?? 0),
  );

export function voucherPayload(values) {
  return {
    ...values,
    discountType: values.discountType || "AMOUNT",
    discount:
      Number(values.discount || 0) *
      (values.discountType === "PERCENT" ? 1 : 1000),
    minOrderValue: Number(values.minOrderValue || 0) * 1000,
    startDate: values.startDate?.format("YYYY-MM-DDTHH:mm:ss"),
    endDate: values.endDate?.endOf("day").format("YYYY-MM-DDTHH:mm:ss"),
  };
}
