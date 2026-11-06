// Design tokens — màu sắc customer (dark + gold như blog)
export const T = {
  primary: "#C9A84C",
  primaryLight: "rgba(201, 168, 76, 0.12)",
  primaryDark: "#B8923F",
  surface: "#111111",
  bg: "#0A0A0A",
  card: "#111111",
  border: "rgba(201, 168, 76, 0.2)",
  text: "#E8E0D0",
  sub: "#9A9080",
  muted: "#9A9080",
  green: "#16A34A",
  greenBg: "rgba(22, 163, 74, 0.12)",
  amber: "#E8C96E",
  amberBg: "rgba(201, 168, 76, 0.12)",
  blue: "#C9A84C",
  blueBg: "rgba(201, 168, 76, 0.12)",
  red: "#DC2626",
  redBg: "rgba(220, 38, 38, 0.12)",
};

// Format số tiền VNĐ
export const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN") + "đ";

export const STATUS_CFG = {
  pending: {
    label: "Chờ xác nhận",
    color: T.amber,
    bg: T.amberBg,
    icon: "⏳",
  },

  processing: {
    label: "Đã xác nhận",
    color: "#93C5FD",
    bg: "rgba(59,130,246,.14)",
    icon: "✅",
  },

  preparing: {
    label: "Đang chuẩn bị",
    color: "#FDBA74",
    bg: "rgba(249,115,22,.14)",
    icon: "👨‍🍳",
  },

  delivering: {
    label: "Đang giao",
    color: "#C4B5FD",
    bg: "rgba(139,92,246,.14)",
    icon: "🛵",
  },

  delivery_failed: {
    label: "Giao hàng thất bại",
    color: T.red,
    bg: T.redBg,
    icon: "⚠️",
  },

  completed: {
    label: "Hoàn thành",
    color: T.green,
    bg: T.greenBg,
    icon: "✅",
  },

  cancelled: {
    label: "Đã hủy",
    color: T.red,
    bg: T.redBg,
    icon: "❌",
  },

  canceled: {
    label: "Đã hủy",
    color: T.red,
    bg: T.redBg,
    icon: "❌",
  },
};
