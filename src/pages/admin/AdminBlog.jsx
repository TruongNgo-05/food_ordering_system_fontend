import { editBlogField, trustedBlogMessage } from "../../utils/blogDocument";
import { useEffect, useRef, useState } from "react";
import { Alert, Button, Input, Modal, Space, Spin, message } from "antd";
import ImageSourceInput from "../../components/common/ImageSourceInput";
import UserHeader from "../../components/user/UserHeader";
import blogService from "../../services/blogService";

export default function AdminBlog() {
  const [saved, setSaved] = useState(null),
    [draft, setDraft] = useState(null),
    [mode, setMode] = useState("view");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const frame = useRef(null);
  const current = useRef(null);
  current.current = { draft, mode };
  const send = () => {
    if (current.current.draft)
      frame.current?.contentWindow?.postMessage(
        {
          type: "BLOG_DOCUMENT",
          document: current.current.draft,
          editing: current.current.mode === "edit",
        },
        window.location.origin,
      );
  };
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await blogService.getAdmin();
      setSaved(data);
      setDraft(data);
      setMode("view");
    } catch (e) {
      setError(e.response?.data?.message || "Không tải được nội dung blog");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const receive = (event) => {
      if (
        !trustedBlogMessage(
          event,
          frame.current?.contentWindow,
          window.location.origin,
        )
      )
        return;
      if (event.data?.type === "BLOG_READY") send();
      if (
        event.data?.type === "BLOG_PREVIEW" &&
        current.current.mode === "edit"
      ) {
        setDraft(event.data.document);
        setMode("preview");
      }
      if (event.data?.type === "BLOG_EDIT" && current.current.mode === "edit") {
        const { field, value } = event.data;
        if (typeof field === "string" && typeof value === "string")
          setDraft((prev) => editBlogField(prev, field, value));
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  useEffect(() => {
    send();
  }, [saved, mode, draft]);
  const dirty =
    !!saved && JSON.stringify(saved.fields) !== JSON.stringify(draft?.fields);
  useEffect(() => {
    const leave = (event) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);
  const discard = () => {
    const reset = () => {
      setDraft(saved);
      setMode("view");
    };
    if (dirty)
      Modal.confirm({
        title: "Bỏ các thay đổi chưa lưu?",
        onOk: reset,
        okText: "Bỏ thay đổi",
        cancelText: "Tiếp tục sửa",
      });
    else reset();
  };
  const save = async () => {
    if (saving || uploading || mode !== "preview") return;
    setSaving(true);
    try {
      const { data } = await blogService.save(draft);
      setSaved(data);
      setDraft(data);
      setMode("view");
      localStorage.setItem("blog-published", String(Date.now()));
      window.dispatchEvent(new Event("blog-published"));
      message.success("Đã lưu. Nội dung mới đã cập nhật lên trang Blog.");
    } catch (e) {
      message.error(
        e.response?.data?.message ||
          "Lưu thất bại; bản nháp vẫn được giữ. Nếu có người khác sửa, sao chép nội dung trước khi tải lại.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <UserHeader
        title="Quản lý Blog"
        description="Chỉnh sửa trực tiếp chữ trên trang, xem trước rồi lưu để xuất bản"
      />
      <Spin spinning={loading} tip="Đang tải nội dung blog...">
        <>
          {error && (
            <Alert
              type="error"
              title={error}
              action={<Button onClick={load}>Thử lại</Button>}
            />
          )}
          <Space wrap className="blog-editor-toolbar">
            {mode === "view" ? (
              <Button
                type="primary"
                disabled={!draft}
                loading={loading}
                onClick={() => setMode("edit")}
              >
                Chỉnh sửa Blog
              </Button>
            ) : (
              <>
                <Button
                  disabled={saving || uploading}
                  onClick={() => {
                    if (mode === "edit")
                      frame.current?.contentWindow?.postMessage(
                        { type: "BLOG_REQUEST_PREVIEW" },
                        window.location.origin,
                      );
                    else setMode("edit");
                  }}
                >
                  {mode === "edit" ? "Xem trước" : "Tiếp tục chỉnh sửa"}
                </Button>
                <Button
                  type="primary"
                  loading={saving}
                  disabled={uploading || mode !== "preview" || !dirty}
                  onClick={save}
                >
                  Lưu và cập nhật Blog
                </Button>
                <Button disabled={saving || uploading} onClick={discard}>
                  Hủy chỉnh sửa
                </Button>
              </>
            )}
            <Button
              disabled={saving || loading || uploading}
              onClick={() => {
                if (dirty)
                  Modal.confirm({
                    title: "Tải lại và bỏ bản nháp chưa lưu?",
                    onOk: load,
                  });
                else void load();
              }}
            >
              Tải lại nội dung
            </Button>
            <Button href="/nhahangnqt" target="_blank">
              Mở trang chính
            </Button>
            <span>
              {mode === "edit"
                ? "Bấm vào chữ có viền để sửa. Thay đổi chưa được xuất bản."
                : mode === "preview"
                  ? "Đang xem trước bản nháp. Bấm Lưu khi nội dung đã phù hợp."
                  : "Nội dung đang xuất bản"}
            </span>
          </Space>
          {mode === "edit" && draft && (
            <section
              className="blog-settings-panel"
              aria-label="Logo header và địa điểm"
            >
              <div>
                <h3>Logo trên header</h3>
                <p>Áp dụng cho header của website. Logo ở footer giữ nguyên.</p>
                <label>
                  Tên thương hiệu
                  <Input
                    aria-label="Tên thương hiệu header"
                    maxLength={80}
                    value={draft.fields?.["header.brandMain"] ?? "JLER"}
                    onChange={(event) =>
                      setDraft((prev) =>
                        editBlogField(
                          prev,
                          "header.brandMain",
                          event.target.value,
                        ),
                      )
                    }
                  />
                </label>
                <label>
                  Dòng mô tả logo
                  <Input
                    aria-label="Dòng mô tả logo header"
                    maxLength={120}
                    value={
                      draft.fields?.["header.brandSub"] ?? "SKY RESTAURANT"
                    }
                    onChange={(event) =>
                      setDraft((prev) =>
                        editBlogField(
                          prev,
                          "header.brandSub",
                          event.target.value,
                        ),
                      )
                    }
                  />
                </label>
                <label className="blog-settings-label">
                  Ảnh logo (tùy chọn)
                </label>
                <ImageSourceInput
                  folder="logos"
                  value={draft.fields?.["header.logoUrl"] || ""}
                  onBusyChange={setUploading}
                  onChange={(url) =>
                    setDraft((prev) =>
                      editBlogField(prev, "header.logoUrl", url),
                    )
                  }
                />
              </div>
              <div>
                <h3>Địa điểm nhà hàng</h3>
                <p>
                  Đổi địa chỉ để cập nhật phần thông tin và bản đồ trên blog.
                </p>
                <label>
                  Địa chỉ nhà hàng
                  <Input.TextArea
                    aria-label="Địa chỉ nhà hàng"
                    rows={3}
                    maxLength={500}
                    value={
                      draft.fields?.["location.address"] ??
                      "Phố Cổ Hà Nội, Việt Nam"
                    }
                    onChange={(event) =>
                      setDraft((prev) =>
                        editBlogField(
                          prev,
                          "location.address",
                          event.target.value,
                        ),
                      )
                    }
                  />
                </label>
                <label>
                  Liên kết Google Maps (tùy chọn)
                  <Input
                    aria-label="Liên kết Google Maps"
                    placeholder="https://maps.app.goo.gl/..."
                    value={draft.fields?.["location.mapsUrl"] || ""}
                    onChange={(event) =>
                      setDraft((prev) =>
                        editBlogField(
                          prev,
                          "location.mapsUrl",
                          event.target.value,
                        ),
                      )
                    }
                  />
                </label>
                <small>
                  Để trống liên kết, nút chỉ đường sẽ tìm theo địa chỉ bạn nhập.
                </small>
              </div>
            </section>
          )}
          <div className="blog-preview-wrapper">
            <iframe
              ref={frame}
              src="/nhahangnqt?adminPreview=1"
              title="Chỉnh sửa và xem trước Blog"
              onLoad={send}
              style={{
                width: "100%",
                height: "75vh",
                border: "1px solid #ddd",
              }}
            />
          </div>
        </>
      </Spin>
    </>
  );
}
