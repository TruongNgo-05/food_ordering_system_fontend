import React, { useState, useEffect } from "react";
import { Button, Empty, Input, Modal, Select, Tag, message } from "antd";
import {
  HistoryOutlined,
  MobileOutlined,
  FireOutlined,
} from "@ant-design/icons";
import tablesStaffService from "../../services/staff/tablesStaffService";
import UserHeader from "../../components/user/UserHeader";

export const formatVND = (num) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    num || 0,
  );

export default function StaffRestaurantOrderHistory() {
  const [completedOrders, setCompletedOrders] = useState([]);
  useEffect(() => {
    let active = true;
    tablesStaffService
      .history()
      .then((response) => {
        if (!active) return;
        setCompletedOrders(
          (response.data?.data || []).map((session) => ({
            id: session.id,
            orderCode: session.orderCode,
            tableId: session.tableId,
            tableName: session.tableNumber,
            startedAt: session.startedAt?.replace("T", " "),
            completedAt: session.endedAt?.replace("T", " "),
            durationMinutes: Math.max(
              0,
              Math.round(
                (new Date(session.endedAt) - new Date(session.startedAt)) /
                  60000,
              ),
            ),
            paymentMethod:
              session.paymentMethod === "CASH" ? "cash" : "transfer_qr",
            subtotal: session.totalAmount,
            finalAmount: session.totalAmount,
            batches: session.batches,
          })),
        );
      })
      .catch((error) => {
        if (active)
          message.error(
            error?.response?.data?.message ||
              "Không tải được lịch sử phiên bàn",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredOrders = completedOrders.filter((order) => {
    const matchSearch =
      order.orderCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.tableName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchMethod =
      selectedMethod === "all" || order.paymentMethod === selectedMethod;
    return matchSearch && matchMethod;
  });

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  return (
    <div className="sroh-container">
      <UserHeader
        title="Lịch sử gọi món và thanh toán tại quầy"
        description="Theo dõi các đợt gọi món và thời gian hoàn tất thanh toán"
      />

      <div className="sroh-filter-bar">
        <Input
          placeholder="Tìm mã đơn, tên bàn..."
          allowClear
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          style={{ flex: 1, minWidth: 220 }}
        />

        <Select
          value={selectedMethod}
          onChange={setSelectedMethod}
          style={{ width: 180 }}
          options={[
            { label: "Tất cả", value: "all" },
            { label: "Chuyển khoản", value: "transfer_qr" },
            { label: "Tiền mặt", value: "cash" },
          ]}
        />
      </div>

      <div className="sroh-split-layout sroh-list-wrapper">
        <div className="sroh-list-column">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => {
              const totalDishes = order.batches.reduce(
                (sum, b) => sum + b.items.reduce((s, it) => s + it.quantity, 0),
                0,
              );

              return (
                <div
                  key={order.id}
                  onClick={() => openOrderDetail(order)}
                  className="sroh-order-card"
                >
                  <div className="sroh-order-header">
                    <div>
                      <span className="sroh-order-code">{order.orderCode}</span>
                      <Tag className="sroh-table-tag">{order.tableName}</Tag>
                      <div className="sroh-order-meta">
                        <span>
                          {order.startedAt} → {order.completedAt} (
                          {order.durationMinutes}p)
                        </span>
                        <span>•</span>
                        <span className="sroh-batch-badge">
                          {order.batches.length} đợt gọi ({totalDishes} món)
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="sroh-order-amount">
                        {formatVND(order.finalAmount)}
                      </div>
                      <div
                        style={{
                          fontSize: "11px",
                          color: "var(--gold-dark)",
                          textAlign: "right",
                          fontWeight: "bold",
                        }}
                      >
                        Đã TT tại Quầy (
                        {order.paymentMethod === "transfer_qr"
                          ? "Chuyển khoản"
                          : "Tiền mặt"}
                        )
                      </div>
                    </div>
                  </div>

                  <div className="sroh-order-timeline-summary">
                    <div className="sroh-batch-chips">
                      <span style={{ fontWeight: "bold", color: "#78716c" }}>
                        Lịch sử:
                      </span>
                      {order.batches.map((b) => (
                        <span key={b.id} className="sroh-batch-chip">
                          Lần {b.batchNumber}: {b.timestamp}
                        </span>
                      ))}
                    </div>
                    <span
                      style={{ color: "var(--gold-dark)", fontWeight: "bold" }}
                    >
                      Chi tiết &gt;
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <Empty description="Không có đơn hàng phù hợp" />
          )}
        </div>
      </div>

      <Modal
        title={
          selectedOrder
            ? `Chi tiết ${selectedOrder.orderCode}`
            : "Chi tiết đơn hàng"
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        width={700}
        footer={[
          <Button key="print" type="primary" onClick={() => window.print()}>
            In hóa đơn
          </Button>,
          <Button key="close" onClick={() => setIsModalOpen(false)}>
            Đóng
          </Button>,
        ]}
      >
        {selectedOrder && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <strong>Mã đơn:</strong>
                <p>{selectedOrder.orderCode}</p>
              </div>
              <div>
                <strong>Bàn:</strong>
                <p>{selectedOrder.tableName}</p>
              </div>
              <div>
                <strong>Thời gian bắt đầu:</strong>
                <p>{selectedOrder.startedAt}</p>
              </div>
              <div>
                <strong>Tổng thời gian:</strong>
                <p>{selectedOrder.durationMinutes} phút</p>
              </div>
              <div>
                <strong>Phương thức:</strong>
                <p>
                  {selectedOrder.paymentMethod === "transfer_qr"
                    ? "Chuyển khoản"
                    : "Tiền mặt"}
                </p>
              </div>
              <div>
                <strong>Tổng tiền:</strong>
                <p>{formatVND(selectedOrder.finalAmount)}</p>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="sroh-timeline-title">
                <HistoryOutlined
                  style={{ color: "var(--gold-dark)", marginRight: "6px" }}
                />
                Lịch sử từng đợt gọi món
              </div>

              <div className="sroh-timeline-list">
                {selectedOrder.batches.map((batch) => {
                  const batchSum = batch.items.reduce(
                    (s, it) => s + it.price * it.quantity,
                    0,
                  );

                  return (
                    <div key={batch.id} className="sroh-batch-card">
                      <div className="sroh-batch-head">
                        <div>
                          <span className="sroh-batch-label">
                            Lần {batch.batchNumber}
                          </span>
                          <span
                            className="sroh-batch-time"
                            style={{ marginLeft: "6px" }}
                          >
                            Lúc <b>{batch.timestamp}</b>
                          </span>
                        </div>
                        <b>{formatVND(batchSum)}</b>
                      </div>

                      <div
                        style={{
                          fontSize: "10px",
                          color: "#a8a29e",
                          margin: "4px 0",
                        }}
                      >
                        {batch.source === "qr_customer" ? (
                          <span>
                            <MobileOutlined style={{ marginRight: "4px" }} />
                            Khách quét mã QR tại bàn
                          </span>
                        ) : (
                          <span>
                            <FireOutlined style={{ marginRight: "4px" }} />
                            Nhân viên ghi bàn
                          </span>
                        )}
                        {batch.note && ` • Ghi chú: "${batch.note}"`}
                      </div>

                      <div className="sroh-batch-items-list">
                        {batch.items.map((it) => (
                          <div key={it.id} className="sroh-batch-item-row">
                            <span>
                              {it.name} (x{it.quantity})
                            </span>
                            <b>{formatVND(it.price * it.quantity)}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sroh-detail-footer">
              <div className="sroh-info-row">
                <span>Tổng tiền món:</span>
                <span>{formatVND(selectedOrder.subtotal)}</span>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
