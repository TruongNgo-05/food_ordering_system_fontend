import React, { useEffect, useState } from "react";
import { Form, Input, Modal, Switch } from "antd";
import ImageSourceInput from "../../common/ImageSourceInput";
export default function BannerEditorModal({
  open,
  onCancel,
  onSubmit,
  form,
  title,
  saving = false,
}) {
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (!open) setUploading(false);
  }, [open]);
  return (
    <Modal
      title={title}
      open={open}
      onCancel={onCancel}
      onOk={onSubmit}
      confirmLoading={saving}
      okButtonProps={{ disabled: uploading }}
      cancelButtonProps={{ disabled: uploading || saving }}
      closable={!uploading && !saving}
      maskClosable={!uploading && !saving}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="title"
          label="Tiêu đề"
          rules={[
            { required: true, whitespace: true, message: "Nhập tiêu đề" },
          ]}
        >
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item
          name="desc"
          label="Mô tả"
          rules={[{ required: true, whitespace: true, message: "Nhập mô tả" }]}
        >
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item
          name="image"
          label="Ảnh banner"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "Tải ảnh lên hoặc nhập liên kết ảnh",
            },
          ]}
        >
          <ImageSourceInput
            folder="banners"
            onBusyChange={setUploading}
            disabled={saving}
          />
        </Form.Item>
        <Form.Item name="active" label="Hiển thị" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
