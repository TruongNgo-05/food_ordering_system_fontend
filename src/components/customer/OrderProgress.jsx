import React from "react";
import {
  CheckOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
const STEPS = [
  ["pending", "Chờ xác nhận"],
  ["processing", "Đã xác nhận"],
  ["preparing", "Chuẩn bị món"],
  ["delivering", "Đang giao"],
  ["completed", "Hoàn thành"],
];
export default function OrderProgress({ status }) {
  if (["cancelled", "delivery_failed"].includes(status))
    return (
      <div className="order-progress-alert" role="status">
        <CloseCircleOutlined />
        <div>
          <strong>
            {status === "cancelled"
              ? "Đơn hàng đã hủy"
              : "Giao hàng không thành công"}
          </strong>
          <p>
            {status === "cancelled"
              ? "Đơn hàng đã dừng xử lý. Bạn có thể đặt lại các món yêu thích."
              : "Vui lòng liên hệ nhà hàng để được hỗ trợ."}
          </p>
        </div>
      </div>
    );
  const active = STEPS.findIndex(([key]) => key === status);
  return (
    <ol className="order-progress" aria-label="Tiến trình đơn hàng">
      {STEPS.map(([key, label], index) => (
        <li
          key={key}
          className={
            index < active ? "is-done" : index === active ? "is-current" : ""
          }
          aria-current={index === active ? "step" : undefined}
        >
          <span className="order-progress-dot">
            {index < active ? (
              <CheckOutlined />
            ) : index === active ? (
              <ClockCircleOutlined />
            ) : (
              index + 1
            )}
          </span>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}
