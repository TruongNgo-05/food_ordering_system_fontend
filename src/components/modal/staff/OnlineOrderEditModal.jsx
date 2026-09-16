import React from "react";
import { Modal, Button, Select } from "antd";

const onlineStatusFlow = {
  PENDING: ["CONFIRMED", "CANCELED"],
  CONFIRMED: ["PREPARING"],
  PREPARING: ["DELIVERING"],
  DELIVERING: ["COMPLETED", "DELIVERY_FAILED"],
  COMPLETED: [],
  DELIVERY_FAILED: [],
  CANCELED: [],
};

const getAvailableStatuses = (currentStatus, options) => {
  return options.filter((opt) =>
    onlineStatusFlow[currentStatus]?.includes(opt.value),
  );
};

const getStatusLabel = (status, options) => {
  const statusMap = {
    PENDING: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận",
    PREPARING: "Đang chuẩn bị",
    DELIVERING: "Đang giao",
    DELIVERY_FAILED: "Giao hàng thất bại",
    COMPLETED: "Hoàn thành",
    CANCELED: "Nhà hàng đã hủy",
  };

  return (
    statusMap[status] ||
    options.find((opt) => opt.value === status)?.label ||
    status
  );
};

const getPaymentMethodLabel = (method) => {
  const map = {
    COD: "Tiền mặt (COD)",
    ONLINE: "Thanh toán online",
  };

  return map[method] || method;
};

const getPaymentStatusLabel = (status) => {
  return status === "PAID" ? "Đã thanh toán" : "Chưa thanh toán";
};

const OnlineOrderEditModal = ({
  open,
  record,
  statusOptions,
  newStatus,
  setNewStatus,
  onSave,
  onClose,
}) => {
  React.useEffect(() => {
    if (open && record) {
      setNewStatus(record.status);
    }
  }, [open, record, setNewStatus]);

  if (!record) {
    return null;
  }

  let availableStatuses = getAvailableStatuses(record.status, statusOptions);

  /*
   * ONLINE:
   * Nếu chưa thanh toán thì không cho COMPLETED.
   *
   * COD:
   * Được COMPLETED vì lúc giao hàng nhân viên thu tiền.
   */
  if (record.paymentMethod === "ONLINE" && record.paymentStatus !== "PAID") {
    availableStatuses = availableStatuses.filter(
      (opt) => opt.value !== "COMPLETED",
    );
  }

  return (
    <Modal
      title="Cập nhật trạng thái đơn hàng online"
      open={open}
      onCancel={onClose}
      footer={null}
      width={400}
    >
      {/* MÃ ĐƠN */}
      <div style={{ marginBottom: 12 }}>
        <strong>Mã đơn:</strong>
        <p>{record.orderCode}</p>
      </div>

      {/* TRẠNG THÁI ĐƠN */}
      <div style={{ marginBottom: 12 }}>
        <strong>Trạng thái hiện tại:</strong>

        <p>{getStatusLabel(record.status, statusOptions)}</p>
      </div>

      {/* CHỌN TRẠNG THÁI */}
      <div style={{ marginBottom: 20 }}>
        <strong>Chọn trạng thái mới:</strong>

        <Select
          style={{
            width: "100%",
            marginTop: 8,
          }}
          value={newStatus}
          onChange={setNewStatus}
          placeholder="Chọn trạng thái"
        >
          {availableStatuses.map((opt) => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>

        {/* CẢNH BÁO ONLINE CHƯA THANH TOÁN */}
        {record.paymentMethod === "ONLINE" &&
          record.paymentStatus !== "PAID" &&
          record.status === "DELIVERING" && (
            <div
              style={{
                marginTop: 10,
                padding: 10,
                background: "#fff7e6",
                border: "1px solid #ffd591",
                borderRadius: 6,
                color: "#ad6800",
              }}
            >
              Khách chưa thanh toán online nên chưa thể hoàn thành đơn.
            </div>
          )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
        }}
      >
        <Button onClick={onClose}>Đóng</Button>

        <Button
          type="primary"
          onClick={() => onSave(newStatus)}
          disabled={!newStatus || newStatus === record.status}
        >
          Lưu
        </Button>
      </div>
    </Modal>
  );
};

export default OnlineOrderEditModal;
