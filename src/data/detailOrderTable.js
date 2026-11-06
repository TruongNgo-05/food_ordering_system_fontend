const DETAIL_ORDER_TABLE_KEY = "detail-order-table-v2";

const readDetails = () => {
  try {
    const stored = window.localStorage.getItem(DETAIL_ORDER_TABLE_KEY);
    const parsed = stored ? JSON.parse(stored) : null;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? Object.assign(Object.create(null), parsed)
      : Object.create(null);
  } catch (error) {
    console.error("Cannot read table order details:", error);
    return Object.create(null);
  }
};

const writeDetails = (details) => {
  try {
    window.localStorage.setItem(
      DETAIL_ORDER_TABLE_KEY,
      JSON.stringify(details),
    );
  } catch (error) {
    // This optional cache must never turn an accepted order into a failure.
    console.warn("Cannot save local table order history:", error);
  }
};

export const addTableOrderCode = (tableNumber, orderCode) => {
  if (!tableNumber || !orderCode) return;

  const details = readDetails();
  const codes = Array.isArray(details[tableNumber]) ? details[tableNumber] : [];

  const hasOrder = codes.some(
    (entry) =>
      (typeof entry === "string" ? entry : entry?.orderCode) === orderCode,
  );

  if (!hasOrder) {
    details[tableNumber] = [
      ...codes,
      { orderCode, orderedAt: new Date().toISOString() },
    ];
    writeDetails(details);
  }
};

export const getTableOrderCodes = (tableNumber) => {
  if (!tableNumber) return [];
  return getTableOrderDetails(tableNumber).map((entry) => entry.orderCode);
};

export const getTableOrderDetails = (tableNumber) => {
  if (!tableNumber) return [];

  const entries = readDetails()[tableNumber];
  return (Array.isArray(entries) ? entries : [])
    .filter(
      (entry) =>
        typeof entry === "string" ||
        (entry && typeof entry.orderCode === "string"),
    )
    .map((entry, index) =>
      typeof entry === "string"
        ? { orderCode: entry, orderedAt: null, orderNumber: index + 1 }
        : { ...entry, orderNumber: index + 1 },
    );
};

export const clearTableOrderCodes = (tableNumber) => {
  if (!tableNumber) return;

  const details = readDetails();
  delete details[tableNumber];
  writeDetails(details);
};

export default {
  addTableOrderCode,
  getTableOrderCodes,
  getTableOrderDetails,
  clearTableOrderCodes,
};
