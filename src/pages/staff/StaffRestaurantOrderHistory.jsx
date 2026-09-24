import React, { useState } from "react";
import "./StaffRestaurantOrderHistory.css";
import { Button, Empty, Input, Modal, Select, Tag } from "antd";
import {
  HistoryOutlined,
  MobileOutlined,
  FireOutlined,
} from "@ant-design/icons";
import UserHeader from "../../components/user/UserHeader";

/* ==========================================================================
   1. MOCK DATA TÍCH HỢP TRONG FILE
   ========================================================================== */

export const formatVND = (num) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    num || 0,
  );

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getOffsetDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const MOCK_COMPLETED_ORDERS = [
  {
    id: "ord-101",
    orderCode: "HD-8012",
    tableId: "T-02",
    tableName: "Bàn 02",
    guestCount: 4,
    startedAt: "17:15",
    completedAt: "18:45",
    durationMinutes: 90,
    cashierName: "Thu Ngân 01 - Mai Lan",
    paymentMethod: "transfer_qr",
    subtotal: 785000,
    finalAmount: 785000,
    batches: [
      {
        id: "b-1",
        batchNumber: 1,
        timestamp: "17:18",
        source: "qr_customer",
        note: "Khách quét QR lần đầu tại bàn",
        items: [
          {
            id: "it-1",
            name: "Lẩu Thái Tomyum hải sản chua cay",
            price: 289000,
            quantity: 1,
          },
          {
            id: "it-2",
            name: "Nem rán hải sản Hà Nội (6 cuốn)",
            price: 75000,
            quantity: 2,
          },
          {
            id: "it-3",
            name: "Trà đào cam sả hạt chia",
            price: 35000,
            quantity: 4,
          },
        ],
      },
      {
        id: "b-2",
        batchNumber: 2,
        timestamp: "17:55",
        source: "qr_customer",
        note: "Gọi thêm món nướng & rau nhúng lẩu",
        items: [
          {
            id: "it-4",
            name: "Ba chỉ bò Mỹ ướp sốt tiêu đen",
            price: 129000,
            quantity: 1,
          },
          {
            id: "it-5",
            name: "Rau tổng hợp & nấm tươi",
            price: 45000,
            quantity: 1,
          },
          {
            id: "it-6",
            name: "Mì tôm lẩu / bún tươi",
            price: 20000,
            quantity: 2,
          },
        ],
      },
      {
        id: "b-3",
        batchNumber: 3,
        timestamp: "18:25",
        source: "qr_customer",
        note: "Gọi tráng miệng sau ăn",
        items: [
          {
            id: "it-7",
            name: "Kem dừa sáp Côn Đảo",
            price: 35000,
            quantity: 2,
          },
        ],
      },
    ],
  },
  {
    id: "ord-102",
    orderCode: "HD-8011",
    tableId: "T-05",
    tableName: "Bàn 05",
    guestCount: 6,
    startedAt: "16:30",
    completedAt: "18:10",
    durationMinutes: 100,
    cashierName: "Thu Ngân 02 - Tuấn Anh",
    paymentMethod: "cash",
    subtotal: 1250000,
    finalAmount: 1250000,
    batches: [
      {
        id: "b-102-1",
        batchNumber: 1,
        timestamp: "16:35",
        source: "staff",
        note: "Nhân viên ghi bàn",
        items: [
          {
            id: "it-9",
            name: "Lẩu riêu cua bắp bò sườn sụn",
            price: 319000,
            quantity: 1,
          },
          {
            id: "it-10",
            name: "Bò Wagyu nướng đá sốt nấm Truffle",
            price: 219000,
            quantity: 2,
          },
          {
            id: "it-11",
            name: "Bia thủ công IPA ướp lạnh",
            price: 45000,
            quantity: 6,
          },
        ],
      },
      {
        id: "b-102-2",
        batchNumber: 2,
        timestamp: "17:20",
        source: "qr_customer",
        note: "Gọi thêm bia",
        items: [
          {
            id: "it-13",
            name: "Bia thủ công IPA ướp lạnh",
            price: 45000,
            quantity: 4,
          },
        ],
      },
    ],
  },
  {
    id: "ord-103",
    orderCode: "HD-8010",
    tableId: "T-01",
    tableName: "Bàn 01",
    guestCount: 2,
    startedAt: "15:20",
    completedAt: "16:25",
    durationMinutes: 65,
    cashierName: "Thu Ngân 01 - Mai Lan",
    paymentMethod: "transfer_qr",
    subtotal: 395000,
    finalAmount: 395000,
    batches: [
      {
        id: "b-103-1",
        batchNumber: 1,
        timestamp: "15:22",
        source: "qr_customer",
        note: "Khách gọi 1 đợt",
        items: [
          {
            id: "it-14",
            name: "Sườn heo sốt BBQ mật ong",
            price: 119000,
            quantity: 1,
          },
          {
            id: "it-15",
            name: "Salad bò sốt chanh leo chua ngọt",
            price: 69000,
            quantity: 1,
          },
          {
            id: "it-17",
            name: "Trà đào cam sả hạt chia",
            price: 35000,
            quantity: 2,
          },
        ],
      },
    ],
  },
];

export const MOCK_RESERVATIONS_DATA = [
  {
    id: "res-01",
    tableId: "T-04",
    tableName: "Bàn 04",
    customerName: "Chị Hoàng Thu Thảo",
    phone: "0912.345.678",
    guestCount: 4,
    bookingDate: getTodayStr(),
    bookingTime: "19:30",
    lockFromTime: "16:30",
    autoCancelTime: "20:00",
    note: "Tiệc sinh nhật gia đình, yêu cầu nến và hoa tươi",
    status: "locked_holding",
  },
  {
    id: "res-02",
    tableId: "T-08",
    tableName: "Bàn 08",
    customerName: "Anh Trần Quốc Huy",
    phone: "0988.777.666",
    guestCount: 6,
    bookingDate: getTodayStr(),
    bookingTime: "21:30",
    lockFromTime: "18:30",
    autoCancelTime: "22:00",
    note: "Tiếp khách đối tác kinh doanh",
    status: "upcoming_waiting",
  },
  {
    id: "res-03",
    tableId: "T-01",
    tableName: "Bàn 01",
    customerName: "Nguyễn Văn Nam",
    phone: "0903.111.222",
    guestCount: 4,
    bookingDate: getOffsetDate(1),
    bookingTime: "19:00",
    lockFromTime: "16:00",
    autoCancelTime: "19:30",
    note: "ĐẶT NGÀY MAI: Bàn 01 hôm nay vẫn đón khách vãng lai bình thường",
    status: "upcoming_waiting",
  },
];

/* ==========================================================================
   2. GIAO DIỆN COMPONENT CHÍNH
   ========================================================================== */

export default function StaffRestaurantOrderHistory() {
  const [completedOrders] = useState(MOCK_COMPLETED_ORDERS);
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
            { label: "SePay", value: "transfer_qr" },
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
                          ? "SePay"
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
                    ? "SePay"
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
