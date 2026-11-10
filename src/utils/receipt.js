export const receiptDefaults = {
  title: "NHÀ HÀNG ẨM THỰC VIỆT",
  hotline: "Hotline: 1900.6868",
  heading: "PHIẾU THANH TOÁN (BILL)",
  footer: "Cảm ơn Quý khách & Hẹn gặp lại!",
};

export const paymentMethodLabels = {
  CASH: "Tiền mặt",
  cash: "Tiền mặt",
  COD: "Tiền mặt (COD)",
  ONLINE: "Chuyển khoản",
  TRANSFER: "Chuyển khoản",
  transfer_qr: "Chuyển khoản",
  AT_TABLE: "Tại bàn",
};

export function normalizeReceipt(record = {}) {
  const rawItems =
    record.items ||
    record.orderGroups?.flatMap((group) => group.items || []) ||
    record.batches?.flatMap((batch) => batch.items || []) ||
    [];
  const items = rawItems.map((item) => ({
    ...item,
    quantity: Number(item.quantity ?? item.qty ?? 0),
  }));
  const subtotal = Number(
    record.subtotal ??
      record.totalPrice ??
      items.reduce(
        (sum, item) => sum + Number(item.price || 0) * item.quantity,
        0,
      ),
  );
  const discount = Number(record.discount || 0);
  return {
    ...record,
    items,
    subtotal,
    discount,
    total: Number(
      record.finalAmount ??
        record.totalAmount ??
        record.total ??
        Math.max(0, subtotal - discount),
    ),
    paymentLabel:
      paymentMethodLabels[record.paymentMethod || record.payment_method] ||
      record.paymentMethod ||
      record.payment_method,
  };
}

export function tableSessionReceipt(session) {
  return {
    orderCode: session.orderCode,
    tableName: session.tableNumber,
    subtotal: session.subtotal ?? session.totalAmount,
    discount: session.discount || 0,
    discountType: session.discountType,
    discountValue: session.discountValue,
    totalAmount: session.totalAmount,
    batches: session.batches,
    startedAt: session.startedAt,
    paidAt: session.endedAt,
    paymentMethod: session.paymentMethod,
    cashReceived: session.cashReceived,
    changeAmount: session.changeAmount,
  };
}
