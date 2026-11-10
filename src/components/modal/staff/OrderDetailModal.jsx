import { Modal, Button } from "antd";
import Receipt from "../../common/Receipt";

const statusLabels = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PREPARING: "Đang chuẩn bị",
  DELIVERING: "Đang giao",
  COMPLETED: "Hoàn thành",
  DELIVERY_FAILED: "Giao thất bại",
  CANCELED: "Đã hủy",
  CANCELLED: "Đã hủy",
};
export default function OrderDetailModal({ open, record, onClose }) {
  return (
    <Modal
      title="Chi tiết đơn hàng"
      open={open}
      onCancel={onClose}
      width={480}
      footer={<Button onClick={onClose}>Đóng</Button>}
    >
      {record && (
        <>
          <Receipt record={record} />
          <p style={{ marginTop: 16 }}>
            Trạng thái: {statusLabels[record.status] || record.status}
          </p>
          {record.paymentStatus && (
            <p>
              Thanh toán:{" "}
              {record.paymentStatus === "PAID"
                ? "Đã thanh toán"
                : "Chưa thanh toán"}
            </p>
          )}
          {record.note && <p>Ghi chú: {record.note}</p>}
          {record.orderGroups?.length > 0 && (
            <details>
              <summary>Các lượt gọi món ({record.orderGroups.length})</summary>
              {record.orderGroups.map((g, i) => (
                <p key={i}>
                  {g.orderCode} · {g.createdAt}
                </p>
              ))}
            </details>
          )}
        </>
      )}
    </Modal>
  );
}
