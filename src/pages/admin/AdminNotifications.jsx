import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Switch,
  message,
} from "antd";
import UserHeader from "../../components/user/UserHeader";
import ImageSourceInput from "../../components/common/ImageSourceInput";
import {
  getDisplaySettings,
  saveDisplaySettings,
  deleteNotification,
} from "../../services/displaySettings";
import { mediaUrl } from "../../utils/mediaUrl";

const defaults = {
  title: "Thông báo dành cho bạn",
  image: "",
  content: "",
  enabled: false,
};
export default function AdminNotifications() {
  const [form] = Form.useForm();
  const values = Form.useWatch([], form) || defaults;
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [exists, setExists] = useState(false);
  const [loadVersion, setLoadVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getDisplaySettings("notification", true)
      .then((data) => {
        if (!active) return;
        form.setFieldsValue({ ...defaults, ...data });
        setExists(!!data.revision);
        setReady(true);
      })
      .catch(() => {
        if (active) message.error("Không tải được thông báo. Hãy thử tải lại.");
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
      const saved = await saveDisplaySettings("notification", data);
      form.setFieldsValue(saved);
      setExists(true);
      message.success("Đã lưu thông báo trang khách hàng");
    } catch {
      message.error("Không lưu được thông báo");
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await deleteNotification();
      form.setFieldsValue(defaults);
      setExists(false);
      message.success("Đã xóa thông báo");
    } catch {
      message.error("Không xóa được thông báo");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <UserHeader
        title="Quản lý thông báo"
        description="Ảnh và nội dung thông báo hiển thị trên trang khách hàng"
      />
      <Spin spinning={loading} tip="Đang tải thông báo...">
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: "clamp(16px, 3vw, 28px)",
            width: "100%",
          }}
        >
          <Alert
            type="info"
            showIcon
            title="Thông báo đang bật xuất hiện tại trang chủ sau khi khách đăng nhập. Khi khách đóng, thông báo không hiện lại trong cùng lần đăng nhập. Lưu nội dung mới sẽ thay thế thông báo hiện tại."
            style={{ marginBottom: 24 }}
          />
          {!ready && !loading && (
            <Button
              style={{ marginBottom: 16 }}
              onClick={() => setLoadVersion((v) => v + 1)}
            >
              Tải lại thông báo
            </Button>
          )}
          <Form
            form={form}
            layout="vertical"
            initialValues={defaults}
            onFinish={save}
            disabled={!ready || busy}
          >
            <Form.Item
              name="title"
              label="Tiêu đề"
              rules={[
                { required: true, whitespace: true, message: "Nhập tiêu đề" },
              ]}
            >
              <Input maxLength={150} />
            </Form.Item>
            <Form.Item
              name="image"
              label="Ảnh thông báo"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Chọn ảnh thông báo",
                },
              ]}
            >
              <ImageSourceInput
                disabled={!ready || busy}
                onBusyChange={setUploading}
                className="notification-image-source"
              />
            </Form.Item>
            <Form.Item
              name="content"
              label="Nội dung"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Nhập nội dung thông báo",
                },
              ]}
            >
              <Input.TextArea rows={6} maxLength={1500} showCount />
            </Form.Item>
            <Form.Item
              name="enabled"
              label="Hiển thị thông báo"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Space wrap>
              <Button
                type="primary"
                htmlType="submit"
                loading={busy}
                disabled={!ready || uploading}
              >
                Lưu thông báo
              </Button>
              <Button
                disabled={!ready || uploading}
                onClick={() => setPreview(true)}
              >
                Xem trước
              </Button>
              <Popconfirm
                title="Xóa thông báo hiện tại?"
                description="Thông báo sẽ ngừng hiển thị trên trang khách hàng."
                onConfirm={remove}
                okText="Xóa"
                cancelText="Hủy"
              >
                <Button danger disabled={!exists || !ready || uploading}>
                  Xóa thông báo
                </Button>
              </Popconfirm>
            </Space>
          </Form>
        </div>
      </Spin>
      <Modal
        title={values.title || defaults.title}
        open={preview}
        onCancel={() => setPreview(false)}
        footer={null}
        width={460}
        centered
      >
        {values.image && (
          <img
            src={mediaUrl(values.image)}
            alt="Ảnh thông báo"
            style={{
              width: "100%",
              maxHeight: "55vh",
              objectFit: "contain",
              borderRadius: 12,
            }}
          />
        )}
        <p
          style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            marginTop: 16,
          }}
        >
          {values.content}
        </p>
      </Modal>
    </>
  );
}
