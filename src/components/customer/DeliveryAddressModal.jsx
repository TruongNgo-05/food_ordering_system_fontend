import React, { useCallback, useEffect, useState } from "react";
import { Button, Empty, Modal, Spin, message } from "antd";
import {
  EnvironmentOutlined,
  PlusOutlined,
  CheckCircleFilled,
  EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import VietnamAddressFields from "./VietnamAddressFields";
import addressService from "../../services/customer/addressService";

const EMPTY = { receiverName: "", receiverPhone: "", address: "" };
export default function DeliveryAddressModal({ open, onCancel, onSave }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let canceled = false;
    setLoading(true);
    setError("");
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(false);
    addressService
      .getMyAddresses()
      .then((res) => {
        if (canceled) return;
        const list = res.data?.data || [];
        setAddresses(list);
        setShowForm(list.length === 0);
      })
      .catch(() => {
        if (!canceled)
          setError("Không tải được địa chỉ. Đóng và mở lại để thử lại.");
      })
      .finally(() => {
        if (!canceled) setLoading(false);
      });
    return () => {
      canceled = true;
    };
  }, [open]);

  const reload = async () => {
    const res = await addressService.getMyAddresses();
    setAddresses(res.data?.data || []);
  };
  const changeAddress = useCallback(
    (address) => setForm((prev) => ({ ...prev, address })),
    [],
  );
  const field = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const selectAddress = async (item) => {
    if (busy) return;
    setBusy(true);
    try {
      await addressService.updateAddress(item.id, { isDefault: true });
      await onSave(item);
      onCancel();
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể chọn địa chỉ");
    } finally {
      setBusy(false);
    }
  };
  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    );
    payload.receiverPhone = payload.receiverPhone.replace(/[\s.-]/g, "");
    if (
      !payload.receiverName ||
      !payload.address ||
      !/^(0[35789]\d{8}|\+84[35789]\d{8})$/.test(payload.receiverPhone)
    ) {
      setError(
        "Vui lòng nhập họ tên, số điện thoại Việt Nam hợp lệ và địa chỉ đầy đủ.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = editingId
        ? await addressService.updateAddress(editingId, {
            ...payload,
            isDefault: true,
          })
        : await addressService.createAddress({ ...payload, isDefault: true });
      const saved = res.data?.data;
      if (!saved?.id) throw new Error("Không nhận được địa chỉ đã lưu");
      await onSave(saved);
      message.success(
        editingId
          ? "Đã cập nhật địa chỉ giao hàng"
          : "Đã lưu địa chỉ giao hàng",
      );
      onCancel();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không lưu được địa chỉ. Vui lòng thử lại.",
      );
    } finally {
      setBusy(false);
    }
  };
  const deleteAddress = (item) =>
    Modal.confirm({
      title: "Xóa địa chỉ này?",
      content: item.address,
      okText: "Xóa địa chỉ",
      cancelText: "Giữ lại",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await addressService.deleteAddress(item.id);
          await reload();
        } catch (err) {
          message.error(
            err.response?.data?.message || "Không xóa được địa chỉ",
          );
          throw err;
        }
      },
    });
  return (
    <Modal
      open={open}
      onCancel={() => !busy && onCancel()}
      footer={null}
      width={680}
      centered
      className="delivery-address-dialog"
      title={
        <span>
          <EnvironmentOutlined /> Địa chỉ giao hàng
        </span>
      }
      maskClosable={!busy}
      closable={!busy}
    >
      <p className="address-intro">
        Chọn nơi nhận món để nhà hàng giao đến bạn thật thuận tiện.
      </p>
      {error && (
        <div className="address-error" role="alert">
          {error}
        </div>
      )}
      <Spin spinning={loading}>
        {!showForm ? (
          <>
            <div className="address-list-heading">
              <h3>Địa chỉ của bạn</h3>
              <span>{addresses.length} địa chỉ</span>
            </div>
            <div className="address-book-list">
              {addresses.map((item) => (
                <article
                  key={item.id}
                  className={`address-book-card ${item.isDefault ? "is-default" : ""}`}
                >
                  <div className="address-pin">
                    <EnvironmentOutlined />
                  </div>
                  <div className="address-book-content">
                    <div className="address-recipient">
                      <strong>{item.receiverName}</strong>
                      <span>{item.receiverPhone}</span>
                    </div>
                    <p>{item.address}</p>
                    {item.isDefault && (
                      <span className="address-default">
                        <CheckCircleFilled /> Mặc định
                      </span>
                    )}
                    <div className="address-book-actions">
                      <Button
                        type="link"
                        icon={<EditOutlined />}
                        disabled={busy}
                        onClick={() => {
                          setEditingId(item.id);
                          setForm({
                            receiverName: item.receiverName || "",
                            receiverPhone: item.receiverPhone || "",
                            address: item.address || "",
                          });
                          setShowForm(true);
                          setError("");
                        }}
                      >
                        Sửa
                      </Button>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        disabled={busy}
                        onClick={() => deleteAddress(item)}
                      >
                        Xóa
                      </Button>
                      <Button
                        type="primary"
                        loading={busy}
                        onClick={() => selectAddress(item)}
                      >
                        Giao đến đây
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
              {!addresses.length && !loading && (
                <Empty description="Bạn chưa lưu địa chỉ nào" />
              )}
            </div>
            <Button
              block
              className="address-add-button"
              icon={<PlusOutlined />}
              disabled={busy || loading}
              onClick={() => {
                setForm(EMPTY);
                setEditingId(null);
                setShowForm(true);
                setError("");
              }}
            >
              Thêm địa chỉ mới
            </Button>
          </>
        ) : (
          <form className="address-editor" onSubmit={save}>
            <div className="address-list-heading">
              <h3>{editingId ? "Chỉnh sửa địa chỉ" : "Địa chỉ mới"}</h3>
              {!!addresses.length && (
                <Button
                  type="text"
                  icon={<ArrowLeftOutlined />}
                  disabled={busy}
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Danh sách
                </Button>
              )}
            </div>
            <div className="address-form-row">
              <label>
                Người nhận
                <input
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={form.receiverName}
                  onChange={field("receiverName")}
                  placeholder="Họ và tên"
                />
              </label>
              <label>
                Số điện thoại
                <input
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={12}
                  value={form.receiverPhone}
                  onChange={field("receiverPhone")}
                  placeholder="0912 345 678"
                />
              </label>
            </div>
            <VietnamAddressFields
              key={editingId || "new"}
              value={form.address}
              onChange={changeAddress}
              disabled={busy}
            />
            <p className="address-form-hint">
              <EnvironmentOutlined /> Ghi đầy đủ số nhà và khu vực để nhân viên
              giao hàng dễ tìm.
            </p>
            <div className="address-editor-footer">
              <Button disabled={busy} onClick={onCancel}>
                Để sau
              </Button>
              <Button type="primary" htmlType="submit" loading={busy}>
                Lưu và dùng địa chỉ
              </Button>
            </div>
          </form>
        )}
      </Spin>
    </Modal>
  );
}
