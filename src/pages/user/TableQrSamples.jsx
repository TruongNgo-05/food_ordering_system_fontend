import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Image,
  Row,
  Space,
  Spin,
  Typography,
} from "antd";
import { CopyOutlined, ExportOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import UserHeader from "../../components/user/UserHeader";
import "../../assets/styles/pages/CustomerTableQrSamples.css";
import tableService from "../../services/user/tableService";

const { Text } = Typography;

const TableQrSamples = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const res = await tableService.getQrTable();

      setTables(res.data.data || []);
    } catch (error) {
      console.error("Load tables error:", error);
      toast.error("Không thể tải danh sách QR bàn");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Đã copy link QR");
    } catch (error) {
      toast.error("Không thể copy link");
    }
  };

  if (loading) {
    return (
      <div className="table-qr-page">
        <div className="table-qr-container">
          <div className="table-qr-loading">
            <Spin size="large" />
            <Text>Đang tải danh sách QR bàn...</Text>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="table-qr-page">
      <div className="table-qr-container">
        <UserHeader
          title="QR Code các bàn"
          description="In mã QR và đặt trên bàn để khách quét gọi món"
        />

        <Row gutter={[20, 20]}>
          {tables.length > 0 ? (
            tables.map((table) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={table.tableNumber}>
                <Card
                  className="table-qr-card"
                  title={
                    <span className="table-qr-title">{table.tableNumber}</span>
                  }
                  actions={[
                    <Button
                      type="link"
                      icon={<ExportOutlined />}
                      onClick={() =>
                        window.open(
                          `/table-order?table=${table.tableNumber}`,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                    >
                      Mở thử
                    </Button>,
                    <Button
                      type="link"
                      icon={<CopyOutlined />}
                      onClick={() =>
                        copyLink(
                          `${window.location.origin}/table-order?table=${table.tableNumber}`,
                        )
                      }
                    >
                      Copy link
                    </Button>,
                  ]}
                >
                  <div className="table-qr-image-wrap">
                    <Image
                      src={table.qrCode}
                      alt={`QR ${table.tableNumber}`}
                      className="table-qr-image"
                      preview
                    />
                  </div>
                  <Space
                    className="table-qr-caption"
                    direction="vertical"
                    size={2}
                  >
                    <Text strong>Quét để gọi món</Text>
                    <Text type="secondary">
                      Đặt mã này tại {table.tableNumber}
                    </Text>
                  </Space>
                </Card>
              </Col>
            ))
          ) : (
            <Col span={24}>
              <Empty description="Không có dữ liệu bàn" />
            </Col>
          )}
        </Row>
      </div>
    </div>
  );
};

export default TableQrSamples;
