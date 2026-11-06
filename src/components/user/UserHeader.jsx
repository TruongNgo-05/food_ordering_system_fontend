import React from "react";
import { Button, Space } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const UserHeader = ({ title, description, buttonText, handleAdd, extra }) => {
  return (
    <div
      className="user-page-header"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <div>
        <h1 style={{ marginBottom: 4 }}>{title}</h1>

        <p style={{ margin: 0, color: "var(--muted, #666)" }}>{description}</p>
      </div>

      <Space wrap className="user-page-header-actions">
        {extra}

        {handleAdd && (
          <Button
            type="primary"
            className="user-header-add-btn"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            {buttonText || "Thêm"}
          </Button>
        )}
      </Space>
    </div>
  );
};

export default UserHeader;
