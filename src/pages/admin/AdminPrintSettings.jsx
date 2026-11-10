import { useEffect, useState } from "react";
import { Form, Input, Button, Spin, message } from "antd";
import UserHeader from "../../components/user/UserHeader";
import Receipt from "../../components/common/Receipt";
import { receiptDefaults } from "../../utils/receipt";
import {
  getDisplaySettings,
  saveDisplaySettings,
} from "../../services/displaySettings";

export default function AdminPrintSettings() {
  const [form] = Form.useForm();
  const values = Form.useWatch([], form);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadVersion, setLoadVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getDisplaySettings("receipt")
      .then((data) => {
        if (!active) return;
        form.setFieldsValue({ ...receiptDefaults, ...data });
        setReady(true);
      })
      .catch(() => {
        if (active) message.error("Không tải được cấu hình in");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [form, loadVersion]);
  const save = async (data) => {
    setBusy(true);
    try {
      await saveDisplaySettings("receipt", data);
      message.success("Đã lưu mẫu in dùng chung");
    } catch {
      message.error("Không lưu được mẫu in");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <UserHeader
        title="Quản lý phần in"
        description="Mẫu hóa đơn dùng chung cho đơn online và tại nhà hàng"
      />
      {!loading && !ready && (
        <Button
          style={{ marginBottom: 16 }}
          onClick={() => setLoadVersion((version) => version + 1)}
        >
          Tải lại cấu hình in
        </Button>
      )}
      <Spin spinning={loading} tip="Đang tải cấu hình in...">
        <div className="print-settings-layout">
          <Form form={form} layout="vertical" onFinish={save}>
            {[
              ["title", "Tên nhà hàng"],
              ["hotline", "Thông tin liên hệ"],
              ["heading", "Tiêu đề hóa đơn"],
              ["footer", "Lời nhắn cuối hóa đơn"],
            ].map(([name, label]) => (
              <Form.Item
                key={name}
                name={name}
                label={label}
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Nhập nội dung",
                  },
                ]}
              >
                <Input.TextArea
                  maxLength={300}
                  autoSize={{ minRows: 1, maxRows: 4 }}
                />
              </Form.Item>
            ))}
            <Button
              disabled={!ready}
              loading={busy}
              type="primary"
              htmlType="submit"
            >
              Lưu mẫu in
            </Button>
          </Form>
          <section className="print-settings-preview">
            <h2>Xem Trước</h2>
            <Receipt
              settings={values}
              record={{
                orderCode: "ODR1234566789",
                tableName: "Bàn 01",
                paymentMethod: "CASH",
                items: [{ name: "Món ăn A", quantity: 1, price: 75000 }],
                totalAmount: 75000,
              }}
            />
          </section>
        </div>
      </Spin>
    </>
  );
}
