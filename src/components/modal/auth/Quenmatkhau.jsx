import { Modal, Form, Input, Button } from "antd";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { sendOtpApi } from "../../../services/authService";

// modal Quên mật khẩu

const Quenmatkhau = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [method, setMethod] = useState("email");

  const selectPhoneMethod = () => {
    setMethod("phone");
    Modal.info({
      title: "Tính năng đang cập nhật",
      content:
        "Gửi mã OTP qua số điện thoại hiện đang được cập nhật. Vui lòng đổi sang phương thức qua email.",
      okText: "Đổi phương thức qua email",
      onOk: () => setMethod("email"),
    });
  };

  const handleForgotPassword = async (values) => {
    try {
      const res = await sendOtpApi({
        email: values.email,
      });

      toast.success(res.data.data);

      localStorage.setItem("resetEmail", values.email);

      onClose();

      navigate("/reset-password");
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể gửi OTP");
    }
  };
  return (
    <Modal
      title="Quên mật khẩu"
      open={open}
      footer={null}
      onCancel={onClose}
      style={{ top: 320 }}
      className="forgot-modal"
    >
      <div className="forgot-method-options" role="group" aria-label="Phương thức nhận OTP">
        <button
          type="button"
          className={`forgot-method-option ${method === "email" ? "is-active" : ""}`}
          aria-pressed={method === "email"}
          onClick={() => setMethod("email")}
        >
          <MailOutlined />
          Gửi OTP qua email
        </button>
        <button
          type="button"
          className={`forgot-method-option ${method === "phone" ? "is-active" : ""}`}
          aria-pressed={method === "phone"}
          onClick={selectPhoneMethod}
        >
          <PhoneOutlined />
          Gửi OTP qua số điện thoại
        </button>
      </div>

      {method === "email" ? (
        <Form layout="vertical" onFinish={handleForgotPassword}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Nhập email của bạn"
              size="large"
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large">
            Gửi OTP
          </Button>
        </Form>
      ) : (
        <div className="forgot-phone-notice">
          <p>Gửi OTP qua số điện thoại hiện chưa khả dụng.</p>
          <Button type="primary" block onClick={() => setMethod("email")}>
            Đổi phương thức qua email
          </Button>
        </div>
      )}
    </Modal>
  );
};
export default Quenmatkhau;
