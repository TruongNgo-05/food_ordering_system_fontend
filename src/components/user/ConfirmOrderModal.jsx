import React, { useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "antd";
import {
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";

const COUNTDOWN_TIME = 5;

const ConfirmOrderModal = ({ open, loading = false, onCancel, onConfirm }) => {
  const [countdown, setCountdown] = useState(COUNTDOWN_TIME);

  // One attempt per opening, shared by the timer and the confirm button.
  const attempted = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const busy = loading || submitted;

  useEffect(() => {
    if (!open) {
      attempted.current = false;
      setSubmitted(false);
      setCountdown(COUNTDOWN_TIME);
    }
  }, [open]);

  const confirmOnce = useCallback(() => {
    if (!open || loading || attempted.current) return;
    attempted.current = true;
    setSubmitted(true);
    onConfirm();
  }, [open, loading, onConfirm]);

  useEffect(() => {
    if (!open || busy) return;
    if (countdown === 0) {
      confirmOnce();
      return;
    }
    const timer = setTimeout(() => setCountdown(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [open, busy, countdown, confirmOnce]);

  const progress = (countdown / COUNTDOWN_TIME) * 100;

  return (
    <Modal
      open={open}
      centered
      footer={null}
      closable={false}
      maskClosable={false}
      width={430}
      className="confirm-order-modal"
    >
      <div className="confirm-order">
        {/* ICON */}
        <div className="confirm-order-icon">
          <ShoppingOutlined />
        </div>

        {/* TITLE */}
        <h2 className="confirm-order-title">Xác nhận đặt hàng</h2>

        <p className="confirm-order-description">
          Bạn có chắc chắn muốn đặt đơn hàng này?
        </p>

        {/* COUNTDOWN */}
        <div className="confirm-countdown-wrapper">
          <div
            className="confirm-countdown"
            style={{
              background: `conic-gradient(
                #f4c542 ${progress}%,
                #eeeeee ${progress}%
              )`,
            }}
          >
            <div className="confirm-countdown-inner">
              <span className="confirm-countdown-number">{countdown}</span>

              <span className="confirm-countdown-text">giây</span>
            </div>
          </div>
        </div>

        {/* INFO */}
        <div className="confirm-order-notice">
          <ClockCircleOutlined />

          <span>
            Đơn hàng sẽ được đặt tự động sau <strong>{countdown} giây</strong>
          </span>
        </div>

        {/* BUTTONS */}
        <div className="confirm-order-actions">
          <button
            type="button"
            className="confirm-order-cancel"
            disabled={busy}
            onClick={onCancel}
          >
            <CloseOutlined />
            Hủy
          </button>

          <button
            type="button"
            className="confirm-order-confirm"
            disabled={busy}
            onClick={confirmOnce}
          >
            {busy ? (
              "Đang đặt..."
            ) : (
              <>
                <CheckOutlined />
                Đặt ngay
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmOrderModal;
