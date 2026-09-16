import React, { useState } from "react";
import "./StaffRestaurantOrderHistory.css";
import { Button, Empty, Radio, Tag } from "antd";
import {
  PrinterOutlined,
  HistoryOutlined,
  MobileOutlined,
  FireOutlined,
} from "@ant-design/icons";
import CustomerSearch from "../../components/common/CustomerSearch";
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
    discountPercent: 5,
    discountAmount: 39250,
    finalAmount: 745750,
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
    discountPercent: 0,
    discountAmount: 0,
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
    discountPercent: 0,
    discountAmount: 0,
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
  const [selectedOrder, setSelectedOrder] = useState(
    MOCK_COMPLETED_ORDERS[0] || null,
  );

  const filteredOrders = completedOrders.filter((order) => {
    const matchSearch =
      order.orderCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.tableName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchMethod =
      selectedMethod === "all" || order.paymentMethod === selectedMethod;
    return matchSearch && matchMethod;
  });

  return (
    <div className="sroh-container">
      <UserHeader
        title="Lịch sử gọi món và thanh toán tại quầy"
        description="Theo dõi các đợt gọi món và thời gian hoàn tất thanh toán"
        extra={
          selectedOrder && (
            <Button onClick={() => window.print()} icon={<PrinterOutlined />}>
              In Hóa Đơn {selectedOrder.orderCode}
            </Button>
          )
        }
      />

      {/* LỊCH SỬ ĐƠN HÀNG */}
      <div className="sroh-split-layout">
        {/* CỘT TRÁI: DANH SÁCH ĐƠN HÀNG */}
        <div>
          <div className="sroh-filter-bar">
            <CustomerSearch
              keyword={searchQuery}
              onKeywordChange={setSearchQuery}
              placeholder="Tìm mã đơn, tên bàn..."
            />

            <Radio.Group
              value={selectedMethod}
              onChange={(event) => setSelectedMethod(event.target.value)}
              optionType="button"
              buttonStyle="solid"
              options={[
                { label: "Tất cả", value: "all" },
                { label: "SePay", value: "transfer_qr" },
                { label: "Tiền mặt", value: "cash" },
              ]}
            />
          </div>

          <div>
            {filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const totalDishes = order.batches.reduce(
                (sum, b) => sum + b.items.reduce((s, it) => s + it.quantity, 0),
                0,
              );

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`sroh-order-card ${isSelected ? "selected" : ""}`}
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
            })}
          </div>
        </div>

        {/* CỘT PHẢI: CHI TIẾT TỪNG ĐỢT GỌI MÓN (TỪ MẤY GIỜ) */}
        <div>
          {selectedOrder ? (
            <div className="sroh-detail-card">
              <div className="sroh-detail-header">
                <div>
                  <div style={{ fontSize: "11px", color: "#a8a29e" }}>
                    Chi tiết đơn hàng
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: "bold" }}>
                    {selectedOrder.orderCode}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--gold-hover)" }}>
                    {selectedOrder.tableName} • Đã thanh toán quầy
                  </div>
                </div>
                <button
                  onClick={() => window.print()}
                  style={{
                    background: "rgba(255,255,255,0.15)",
                    border: "none",
                    color: "white",
                    padding: "8px",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  <PrinterOutlined />
                </button>
              </div>

              <div className="sroh-detail-info-grid">
                <div className="sroh-info-row">
                  <span>Bắt đầu gọi:</span>
                  <b>{selectedOrder.startedAt}</b>
                </div>
                <div className="sroh-info-row">
                  <span>Thanh toán tại quầy:</span>
                  <b>
                    {selectedOrder.completedAt} ({selectedOrder.durationMinutes}{" "}
                    phút)
                  </b>
                </div>
              </div>

              {/* TIMELINE TỪNG ĐỢT GỌI MÓN */}
              <div className="sroh-timeline-container">
                <div className="sroh-timeline-title">
                  <HistoryOutlined
                    style={{ color: "var(--gold-dark)", marginRight: "6px" }}
                  />
                  Lịch sử từng đợt gọi món (từ mấy giờ):
                </div>

                <div className="sroh-timeline-list">
                  {selectedOrder.batches.map((batch) => {
                    const batchSum = batch.items.reduce(
                      (s, it) => s + it.price * it.quantity,
                      0,
                    );

                    return (
                      <div key={batch.id} className="sroh-batch-card">
                        <div className="sroh-timeline-dot" />

                        <div className="sroh-batch-card-header">
                          <div>
                            <span className="sroh-batch-number">
                              Lần gọi {batch.batchNumber}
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
                              <MobileOutlined style={{ marginRight: "4px" }} />{" "}
                              Khách quét mã QR tại bàn
                            </span>
                          ) : (
                            <span>
                              <FireOutlined style={{ marginRight: "4px" }} />{" "}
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
                  <span>Tạm tính:</span>
                  <span>{formatVND(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div
                    className="sroh-info-row"
                    style={{ color: "var(--gold-dark)", fontWeight: "bold" }}
                  >
                    <span>Giảm giá ({selectedOrder.discountPercent}%):</span>
                    <span>-{formatVND(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="sroh-total-row">
                  <span>Tổng tiền đã thu:</span>
                  <span style={{ color: "#059669" }}>
                    {formatVND(selectedOrder.finalAmount)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <Empty description="Chọn đơn hàng để xem chi tiết timeline" />
          )}
        </div>
      </div>
      {/*
        Lịch đặt bàn đa ngày đã được loại khỏi trang lịch sử.
        <div
          style={{
            background: "white",
            border: "1px solid #e7e5e4",
            borderRadius: "16px",
            padding: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "900" }}>
                Lịch Đặt Bàn Online Đa Ngày (Xếp theo thời gian đến)
              </h3>
              <p className="sroh-subtitle">
                Khóa trước 3 tiếng &amp; tự hủy trễ 30 phút
              </p>
            </div>

            <button
              onClick={() =>
                setResSortOrder(resSortOrder === "asc" ? "desc" : "asc")
              }
              className="sroh-tab-btn"
              style={{ background: "#f5f5f4", color: "#1c1917" }}
            >
              <SwapOutlined /> Thời gian:{" "}
              {resSortOrder === "asc" ? "Sớm nhất trước" : "Muộn nhất trước"}
            </button>
          </div>

          <div className="sroh-res-grid">
            {sortedReservations.map((res) => (
              <div
                key={res.id}
                className={`sroh-res-card ${res.status === "locked_holding" ? "holding" : ""}`}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontWeight: "900", fontSize: "15px" }}>
                    {res.tableName}
                  </span>
                  {res.status === "locked_holding" ? (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "bold",
                        padding: "2px 8px",
                        borderRadius: "20px",
                        background: "#2563eb",
                        color: "white",
                      }}
                    >
                      <LockOutlined
                        style={{ marginRight: "4px" }}
                      />{" "}
                      Đang khóa 3h
                    </span>
                  ) : (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "bold",
                        padding: "2px 8px",
                        borderRadius: "20px",
                        background: "#f5f5f4",
                        color: "#57534e",
                      }}
                    >
                      <UnlockOutlined
                        style={{ marginRight: "4px" }}
                      />{" "}
                      Chưa khóa
                    </span>
                  )}
                </div>

                <div
                  style={{
                    fontSize: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div className="sroh-info-row">
                    <span>Khách:</span>
                    <b>
                      {res.customerName} ({res.guestCount} khách)
                    </b>
                  </div>
                  <div className="sroh-info-row">
                    <span>SĐT:</span>
                    <b>{res.phone}</b>
                  </div>
                  <div
                    className="sroh-info-row"
                    style={{
                      background: "#eff6ff",
                      padding: "6px",
                      borderRadius: "6px",
                    }}
                  >
                    <span style={{ color: "#1e40af" }}>Giờ hẹn:</span>
                    <b style={{ color: "#1e40af" }}>
                      {res.bookingTime} ({res.bookingDate})
                    </b>
                  </div>
                  <div
                    className="sroh-info-row"
                    style={{ fontSize: "11px", color: "#a8a29e" }}
                  >
                    <span>Khóa trước: {res.lockFromTime}</span>
                    <span>Tự hủy: {res.autoCancelTime}</span>
                  </div>
                  {res.note && (
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#78716c",
                        fontStyle: "italic",
                        marginTop: "4px",
                      }}
                    >
                      "{res.note}"
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      */}
    </div>
  );
}
