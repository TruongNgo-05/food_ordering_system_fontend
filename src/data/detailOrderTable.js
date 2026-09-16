const DETAIL_ORDER_TABLE_KEY = "detail-order-table-v2";

const readDetails = () => {
  try {
    const stored = window.localStorage.getItem(DETAIL_ORDER_TABLE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error("Cannot read table order details:", error);
    return {};
  }
};

const writeDetails = (details) => {
  window.localStorage.setItem(DETAIL_ORDER_TABLE_KEY, JSON.stringify(details));
};

export const addTableOrderCode = (tableNumber, orderCode) => {
  if (!tableNumber || !orderCode) return;

  const details = readDetails();
  const codes = details[tableNumber] || [];

  const hasOrder = codes.some(
    (entry) =>
      (typeof entry === "string" ? entry : entry.orderCode) === orderCode,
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
  return (readDetails()[tableNumber] || []).map((entry) =>
    typeof entry === "string" ? entry : entry.orderCode,
  );
};

export const getTableOrderDetails = (tableNumber) => {
  if (!tableNumber) return [];

  return (readDetails()[tableNumber] || []).map((entry, index) =>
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
