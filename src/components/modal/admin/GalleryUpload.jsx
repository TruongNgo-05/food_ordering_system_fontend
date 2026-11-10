import { useState, useEffect } from "react";
import { Input, Button, Image, Upload, message, Form } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const parseAdditionalImages = (value) =>
  String(value || "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

const EMPTY_FILES = [];

const GalleryUpload = ({ form }) => {
  const imageFiles = Form.useWatch("imageFiles", form) || EMPTY_FILES;

  const additionalImages = Form.useWatch("additionalImages", form) || "";

  const imageUrls = parseAdditionalImages(additionalImages);

  const [imageFilePreviews, setImageFilePreviews] = useState({});

  useEffect(() => {
    const generatePreviews = async () => {
      const previews = {};
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        if (file instanceof File) {
          previews[i] = await fileToDataUrl(file);
        }
      }
      setImageFilePreviews(previews);
    };
    generatePreviews();
  }, [imageFiles]);

  const handleDeleteUrl = (img, index) => {
    const list = [...imageUrls];

    list.splice(index, 1);

    form.setFieldValue("additionalImages", list.join("\n"));

    message.success("Đã xóa ảnh phụ");
  };

  // ================= DELETE FILE =================
  const handleDeleteFile = (index) => {
    const list = [...imageFiles];
    list.splice(index, 1);
    form.setFieldValue("imageFiles", list);
  };

  return (
    <>
      <Input.Search
        placeholder="Nhập link ảnh phụ"
        className="gallery-add-search"
        enterButton="Thêm"
        onSearch={(value) => {
          if (!value.trim()) return;

          form.setFieldValue(
            "additionalImages",
            [...imageUrls, value].join("\n"),
          );
        }}
        style={{ marginBottom: 10 }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {/* ================= URL IMAGES ================= */}
        {imageUrls.map((img, i) => (
          <div
            key={`url-${i}`}
            style={{
              position: "relative",
              width: 80,
              height: 80,
            }}
          >
            <Image
              src={img}
              width={80}
              height={80}
              style={{ objectFit: "cover", borderRadius: 8 }}
            />

            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              style={{ position: "absolute", top: 2, right: 2 }}
              onClick={() => handleDeleteUrl(img, i)}
            />
          </div>
        ))}

        {/* FILE IMAGES */}
        {imageFiles.map((file, i) => (
          <div
            key={`file-${i}`}
            style={{
              position: "relative",
              width: 80,
              height: 80,
            }}
          >
            {imageFilePreviews[i] ? (
              <>
                <Image
                  src={imageFilePreviews[i]}
                  width={80}
                  height={80}
                  style={{
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />

                <Button
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  style={{
                    position: "absolute",
                    top: 2,
                    right: 2,
                  }}
                  onClick={() => handleDeleteFile(i)}
                />
              </>
            ) : (
              <div
                style={{
                  width: 80,
                  height: 80,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#f3f4f6",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "#999",
                }}
              >
                Loading...
              </div>
            )}
          </div>
        ))}

        {/* ================= UPLOAD ================= */}
        <Upload
          multiple
          showUploadList={false}
          beforeUpload={(file) => {
            const current = form.getFieldValue("imageFiles") || [];

            form.setFieldValue("imageFiles", [...current, file]);

            return false;
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              border: "1px dashed #ccc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              borderRadius: 8,
              background: "#fafafa",
            }}
          >
            <PlusOutlined style={{ fontSize: 24, color: "#999" }} />
          </div>
        </Upload>
      </div>
    </>
  );
};

export default GalleryUpload;
