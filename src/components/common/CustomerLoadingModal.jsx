import { Modal, Spin } from "antd";

export default function CustomerLoadingModal({
  open,
  title = "Đang tải thực đơn",
  description = "Đang tìm những món phù hợp...",
}) {
  return (
    <Modal
      open={open}
      centered
      closable={false}
      footer={null}
      keyboard={false}
      maskClosable={false}
      width={280}
      className="customer-loading-modal"
    >
      <div className="customer-loading-modal-content">
        <Spin size="large" />
        <div>
          <strong>{title}</strong>
          <span>{description}</span>
        </div>
      </div>
    </Modal>
  );
}
