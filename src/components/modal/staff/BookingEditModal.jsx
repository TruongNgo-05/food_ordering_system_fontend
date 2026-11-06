import React, { useEffect } from "react";
import { Modal, Button, Select, Tag } from "antd";

const bookingStatusFlow = {
  PENDING: ["CONFIRMED", "CANCELED"],
  CONFIRMED: ["CANCELED"],
  CANCELED: [],
  CHECKED_IN: [],
  COMPLETED: [],
};

const statusOptions = [
  {
    value: "CONFIRMED",
    label: "Xác nhận đặt bàn",
  },
  {
    value: "CANCELED",
    label: "Hủy đặt bàn",
  },
];

const getAvailableStatuses = (currentStatus) => {
  return statusOptions.filter((option) =>
    bookingStatusFlow[currentStatus]?.includes(option.value),
  );
};

const getStatusLabel = (status) => {
  const map = {
    PENDING: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận",
    CHECKED_IN: "Đã check-in",
    COMPLETED: "Khách đã đến",
    CANCELED: "Đã hủy",
  };

  return map[status] || "Không xác định";
};

const getStatusColor = (status) => {
  const map = {
    PENDING: "gold",
    CONFIRMED: "blue",
    CHECKED_IN: "green",
    COMPLETED: "default",
    CANCELED: "red",
  };

  return map[status] || "default";
};

const BookingEditModal = ({
  open,
  record,
  newStatus,
  setNewStatus,
  onSave,
  onClose,
}) => {
  useEffect(() => {
    if (open && record) {
      const available = getAvailableStatuses(record.status);

      if (available.length > 0) {
        setNewStatus(available[0].value);
      } else {
        setNewStatus("");
      }
    }
  }, [open, record, setNewStatus]);

  const availableStatuses = record ? getAvailableStatuses(record.status) : [];

  return (
    <Modal
      title="Cập nhật trạng thái đặt bàn"
      open={open}
      onCancel={onClose}
      footer={null}
      width={450}
    >
      {record && (
        <>
          <div style={{ marginBottom: 16 }}>
            <strong>Mã đặt bàn:</strong>
            <div style={{ marginTop: 5 }}>{record.reservationCode}</div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <strong>Khách hàng:</strong>
            <div style={{ marginTop: 5 }}>{record.customerName}</div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <strong>Bàn:</strong>
            <div style={{ marginTop: 5 }}>Bàn {record.tableNumber}</div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <strong>Trạng thái hiện tại:</strong>

            <div style={{ marginTop: 8 }}>
              <Tag color={getStatusColor(record.status)}>
                {getStatusLabel(record.status)}
              </Tag>
            </div>
          </div>

          {availableStatuses.length > 0 ? (
            <>
              <div style={{ marginBottom: 20 }}>
                <strong>Chuyển trạng thái:</strong>

                <Select
                  style={{
                    width: "100%",
                    marginTop: 8,
                  }}
                  value={newStatus || undefined}
                  onChange={setNewStatus}
                  options={availableStatuses}
                />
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
                  danger={newStatus === "CANCELED"}
                  disabled={!newStatus}
                  onClick={() => onSave(newStatus)}
                >
                  {newStatus === "CONFIRMED"
                    ? "Xác nhận đặt bàn"
                    : "Hủy đặt bàn"}
                </Button>
              </div>
            </>
          ) : (
            <div
              style={{
                padding: "12px 16px",
                background: "#f5f5f5",
                borderRadius: 8,
                marginBottom: 20,
              }}
            >
              {record.status === "CONFIRMED" &&
                "Khách chưa đến: có thể hủy lịch sau khi kiểm tra."}

              {record.status === "CANCELED" &&
                "Đặt bàn đã bị hủy và không thể xác nhận lại."}

              {record.status === "CHECKED_IN" &&
                "Khách đã check-in. Không thể cập nhật tại bảng này."}

              {record.status === "COMPLETED" && "Đặt bàn đã hoàn thành."}
            </div>
          )}

          {availableStatuses.length === 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <Button onClick={onClose}>Đóng</Button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default BookingEditModal;
