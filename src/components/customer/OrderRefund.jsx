import { useCallback, useEffect, useState } from "react";
import { Alert, Button, Form, Input, Spin, message } from "antd";
import refundService from "../../services/refundService";

export default function OrderRefund({ orderId }) {
  const [refund, setRefund] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await refundService.forOrder(orderId);
      setRefund(data);
    } catch (e) {
      setError(
        e.response?.data?.message || "Không tải được thông tin hoàn tiền",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);
  useEffect(() => {
    void load();
  }, [load, orderId]);
  const send = async (values) => {
    if (saving) return;
    setSaving(true);
    try {
      const { data } = await refundService.request(orderId, values);
      setRefund(data);
      message.success("Đã gửi thông tin nhận tiền");
    } catch (e) {
      message.error(e.response?.data?.message || "Không gửi được yêu cầu");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section
      className="ord-detail-card"
      style={{ margin: "20px 0", padding: 24 }}
    >
      <h3>Hoàn tiền đơn hàng</h3>
      {loading ? (
        <Spin />
      ) : error ? (
        <>
          <Alert type="error" title={error} />
          <Button onClick={load}>Thử lại</Button>
        </>
      ) : (
        refund && (
          <>
            <p>
              Số tiền hoàn:{" "}
              <b>{Number(refund.amount).toLocaleString("vi-VN")} đ</b>
            </p>
            {refund.status === "WAITING_REQUEST" && (
              <>
                <p>
                  Đơn đã hủy hoặc giao không thành công. Nhập chính xác tài
                  khoản để nhà hàng hoàn tiền. Sau khi gửi, thông tin sẽ được
                  khóa để xử lý.
                </p>
                <Form form={form} layout="vertical" onFinish={send}>
                  <Form.Item
                    name="bankName"
                    label="Ngân hàng"
                    rules={[{ required: true, whitespace: true }]}
                  >
                    <Input maxLength={255} />
                  </Form.Item>
                  <Form.Item
                    name="bankAccountNumber"
                    label="Số tài khoản"
                    rules={[{ required: true, whitespace: true }]}
                  >
                    <Input maxLength={255} />
                  </Form.Item>
                  <Form.Item
                    name="bankAccountName"
                    label="Tên chủ tài khoản"
                    rules={[{ required: true, whitespace: true }]}
                  >
                    <Input maxLength={255} />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={saving}>
                    Gửi thông tin nhận tiền
                  </Button>
                </Form>
              </>
            )}
            {refund.status === "PROCESSING" && (
              <Alert
                type="info"
                title="Nhà hàng đã nhận thông tin và đang xử lý hoàn tiền."
                description={`${refund.bankName} · ${refund.bankAccountNumber} · ${refund.bankAccountName}`}
              />
            )}
            {refund.status === "COMPLETED" && (
              <Alert
                type="success"
                title="Nhà hàng đã ghi nhận hoàn tiền"
                description={`Mã giao dịch: ${refund.transactionId} · ${new Date(refund.completedAt).toLocaleString("vi-VN")}`}
              />
            )}
            {refund.status !== "WAITING_REQUEST" && (
              <Button onClick={load} style={{ marginTop: 12 }}>
                Cập nhật trạng thái
              </Button>
            )}
          </>
        )
      )}
    </section>
  );
}
