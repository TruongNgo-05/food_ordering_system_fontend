import { useEffect, useRef, useState } from "react";
import { Button, Input, Segmented, message } from "antd";
import {
  UploadOutlined,
  LinkOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { uploadImage } from "../../services/admin/mediaService";
import { mediaUrl } from "../../utils/mediaUrl";

export default function ImageSourceInput({
  value = "",
  onChange,
  folder = "banners",
  onBusyChange,
  disabled = false,
  className = "",
}) {
  const [mode, setMode] = useState("upload");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef(null),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => setFailed(false), [value]);
  const select = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      message.error("Chọn ảnh JPG/PNG không quá 5 MB");
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    try {
      const url = await uploadImage(file, folder);
      if (!url) throw new Error("Không nhận được URL ảnh");
      if (mounted.current) {
        onChange?.(url);
        message.success("Đã tải ảnh lên");
      }
    } catch (error) {
      if (mounted.current)
        message.error(
          error.response?.data?.message ||
            "Không tải được ảnh. Vui lòng thử lại.",
        );
    } finally {
      if (mounted.current) {
        setBusy(false);
        onBusyChange?.(false);
      }
    }
  };
  return (
    <div className={`image-source-input ${className}`.trim()}>
      <Segmented
        disabled={busy || disabled}
        value={mode}
        onChange={setMode}
        options={[
          { value: "upload", label: "Tải từ máy", icon: <UploadOutlined /> },
          { value: "link", label: "Dùng liên kết", icon: <LinkOutlined /> },
        ]}
      />
      {mode === "upload" ? (
        <div className="image-upload-area">
          <UploadOutlined />
          <p>Chọn ảnh từ laptop hoặc điện thoại</p>
          <small>JPG, PNG · Tối đa 5 MB</small>
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg"
            aria-label="Chọn file ảnh"
            onChange={select}
            hidden
          />
          <Button
            disabled={disabled}
            loading={busy}
            onClick={() => input.current?.click()}
          >
            Chọn ảnh
          </Button>
        </div>
      ) : (
        <Input
          disabled={busy || disabled}
          aria-label="Liên kết ảnh"
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder="https://..."
        />
      )}
      {!!value && (
        <div className="image-source-preview">
          {!failed ? (
            <img
              src={mediaUrl(value)}
              alt="Ảnh xem trước"
              onError={() => setFailed(true)}
            />
          ) : (
            <span>
              Không tải được ảnh xem trước. Kiểm tra đường dẫn hoặc chọn ảnh
              khác.
            </span>
          )}
          <Button
            disabled={busy || disabled}
            icon={<DeleteOutlined />}
            onClick={() => onChange?.("")}
          >
            Bỏ ảnh
          </Button>
        </div>
      )}
    </div>
  );
}
