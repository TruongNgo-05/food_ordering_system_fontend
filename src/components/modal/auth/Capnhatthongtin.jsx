import React, { useCallback, useState, useEffect, useContext } from "react";
import { Modal, Form, Input, Button, message, Tabs } from "antd";
import { LinkOutlined, UploadOutlined, CloseOutlined } from "@ant-design/icons";
import { AuthContext } from "../../../context/authContext";
import CustomerLoadingModal from "../../common/CustomerLoadingModal";
import {
  getCurrentUserApi,
  deleteAvatarApi,
} from "../../../services/userService";

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const Capnhatthongtin = ({
  open = false,
  onCancel = () => {},
  onUpdate = () => {},
}) => {
  const { refreshUser } = useContext(AuthContext);
  const [form] = Form.useForm();
  const fileInputRef = React.useRef(null);

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState("");
  const [avatarTab, setAvatarTab] = useState("upload");
  const [urlError, setUrlError] = useState("");

  const getImageUrl = (src) => {
    if (!src || typeof src !== "string") return "";

    const trimmed = src.trim();

    if (
      trimmed.startsWith("data:image/") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("blob:")
    ) {
      return trimmed;
    }

    if (trimmed.startsWith("/")) {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://localhost:8080/api";
      const baseUrl = apiUrl.replace("/api", "");
      return baseUrl + trimmed;
    }

    if (trimmed) {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://localhost:8080/api";
      const baseUrl = apiUrl.replace("/api", "");
      return baseUrl + "/" + trimmed;
    }

    return "";
  };

  const loadCurrentUser = useCallback(async () => {
    const res = await getCurrentUserApi();
    const user = res.data.data;
    form.setFieldsValue({
      fullName:
        user.fullName ||
        `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      email: user.email || "",
      phone: user.phone || "",
    });

    setAvatarPreview(user.avatar || "");
    setAvatarUrlInput(user.avatar || "");
    setAvatarLoadError(false);
  }, [form]);
  useEffect(() => {
    if (!open) return undefined;

    let active = true;
    setLoadingProfile(true);
    loadCurrentUser()
      .catch((error) => {
        console.error("Load user failed", error);
        if (active) message.error("Không thể tải thông tin cá nhân.");
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [loadCurrentUser, open]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      let avatarFile = null;
      let avatarUrl = "";

      if (avatarPreview?.startsWith("data:")) {
        const res = await fetch(avatarPreview);
        const blob = await res.blob();

        avatarFile = new File([blob], "avatar.jpg", {
          type: blob.type,
        });
      } else {
        avatarUrl = avatarPreview;
      }

      await onUpdate({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        avatar: avatarUrl,
        avatarFile,
      });

      await loadCurrentUser();
      onCancel();
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setAvatarPreview("");
    setAvatarUrlInput("");
    setUrlError("");
    setAvatarTab("upload");
    setAvatarLoadError(false);
    onCancel();
  };

  const onUploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      message.error("Ảnh phải nhỏ hơn 10MB");
      return;
    }

    try {
      const base64 = await fileToDataUrl(file);
      setAvatarPreview(base64);
      setAvatarUrlInput("");
      setAvatarLoadError(false);
    } catch {
      message.error("Không thể đọc file");
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAvatarUrlApply = () => {
    const trimmed = avatarUrlInput.trim();
    setUrlError("");

    if (!trimmed) {
      setUrlError("Vui lòng nhập URL ảnh!");
      return;
    }

    try {
      new URL(trimmed);
    } catch {
      setUrlError("URL không hợp lệ! Vui lòng kiểm tra lại.");
      return;
    }

    setAvatarPreview(trimmed);
    setAvatarLoadError(false);
    message.success("Đã áp dụng ảnh từ URL!");
  };

  const handleUrlKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAvatarUrlApply();
    }
  };

  const handleDeleteAvatar = () => {
    Modal.confirm({
      title: "Xóa ảnh đại diện?",
      content: "Bạn có chắc chắn muốn xóa ảnh đại diện hiện tại không?",
      okText: "Xóa",
      cancelText: "Hủy",
      okType: "danger",

      async onOk() {
        try {
          await deleteAvatarApi();

          setAvatarPreview("");
          setAvatarUrlInput("");
          setAvatarLoadError(false);

          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }

          await refreshUser();

          message.success("Đã xóa ảnh đại diện!");
        } catch (error) {
          console.error("Delete avatar error:", error);

          message.error(
            error.response?.data?.message || "Xóa ảnh đại diện thất bại!",
          );
        }
      },
    });
  };

  const tabItems = [
    {
      key: "upload",
      label: (
        <span>
          <UploadOutlined /> Tải lên
        </span>
      ),
      children: (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            paddingTop: 8,
          }}
        >
          <label htmlFor="avatar-upload-input" className="profile-upload-label">
            <UploadOutlined />
            Chọn ảnh từ máy tính
          </label>

          <input
            ref={fileInputRef}
            id="avatar-upload-input"
            type="file"
            accept="image/*"
            onChange={onUploadAvatar}
            style={{ display: "none" }}
          />

          <span style={{ fontSize: 12, color: "#9ca3af" }}>Tối đa 10MB</span>
        </div>
      ),
    },
    {
      key: "url",
      label: (
        <span>
          <LinkOutlined /> Từ URL
        </span>
      ),
      children: (
        <div style={{ paddingTop: 8 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <Input
              placeholder="https://example.com/avatar.jpg"
              value={avatarUrlInput}
              onChange={(e) => {
                setAvatarUrlInput(e.target.value);
                setUrlError("");
              }}
              onKeyDown={handleUrlKeyDown}
              size="middle"
              status={urlError ? "error" : ""}
              style={{ flex: 1 }}
              prefix={<LinkOutlined style={{ color: "#9ca3af" }} />}
            />
            <Button onClick={handleAvatarUrlApply} type="default">
              Áp dụng
            </Button>
          </div>

          {urlError && (
            <div style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>
              {urlError}
            </div>
          )}

          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 6 }}>
            Nhập URL ảnh công khai và nhấn <strong>Áp dụng</strong> hoặc{" "}
            <strong>Enter</strong>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <Modal
        title="Cập nhật thông tin cá nhân"
        open={open}
        onCancel={handleCancel}
        footer={null}
        width={500}
        destroyOnHidden
        className="profile-update-modal"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {/* Avatar */}
          <Form.Item label="Ảnh đại diện">
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {/* Preview */}
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  overflow: "visible",
                  background: "#f3f4f6",
                  border: "2px solid #e5e7eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                {avatarPreview ? (
                  <>
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        overflow: "hidden",
                      }}
                    >
                      {!avatarLoadError ? (
                        <img
                          src={getImageUrl(avatarPreview)}
                          alt="avatar-preview"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                          onLoad={() => setAvatarLoadError(false)}
                          onError={() => {
                            message.error("Không thể tải ảnh từ URL này!");
                            setAvatarLoadError(true);
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            color: "#9ca3af",
                            padding: 4,
                            textAlign: "center",
                          }}
                        >
                          Không thể tải ảnh
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleDeleteAvatar}
                      style={{
                        position: "absolute",
                        top: -8,
                        right: -8,
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "#ef4444",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        fontWeight: "bold",
                        transition: "background-color 0.2s",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                        zIndex: 10,
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = "#dc2626";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = "#ef4444";
                      }}
                      title="Xóa ảnh"
                    >
                      <CloseOutlined />
                    </button>
                  </>
                ) : (
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>Ảnh</span>
                )}
              </div>

              {/* Tabs upload / URL */}
              <div style={{ flex: 1 }}>
                <Tabs
                  activeKey={avatarTab}
                  onChange={setAvatarTab}
                  items={tabItems}
                  size="small"
                  className="profile-avatar-tabs"
                />
              </div>
            </div>
          </Form.Item>

          <Form.Item
            label="Full Name"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
          >
            <Input placeholder="Nhập họ tên..." size="large" />
          </Form.Item>

          {/* Email */}
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email!" },
              { type: "email", message: "Email không hợp lệ!" },
            ]}
          >
            <Input placeholder="Nhập email..." size="large" />
          </Form.Item>

          {/* Phone */}
          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: "Vui lòng nhập số điện thoại!" },
              {
                pattern: /^[0-9]{10,11}$/,
                message: "Số điện thoại phải có 10-11 chữ số!",
              },
            ]}
          >
            <Input placeholder="Nhập số điện thoại..." size="large" />
          </Form.Item>

          {/* Buttons */}
          <Form.Item>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}
            >
              <Button onClick={handleCancel} size="large">
                Hủy
              </Button>

              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                size="large"
                className="profile-submit-btn"
              >
                Cập nhật
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
      <CustomerLoadingModal
        open={loadingProfile}
        title="Đang tải thông tin"
        description="Vui lòng đợi trong giây lát..."
      />
    </>
  );
};

export default Capnhatthongtin;
