import { tableSessionReceipt } from "../../utils/receipt";
import { formatVND } from "../../utils/pricing";
import dayjs from "dayjs";
import ConsoleDateFilter from "../../components/common/ConsoleDateFilter";
import AppPagination from "../../components/common/AppPagination";
import Receipt from "../../components/common/Receipt";
import { useState, useEffect } from "react";
import { Button, Empty, Modal, Select, Spin, Tag, message } from "antd";
import tablesStaffService from "../../services/staff/tablesStaffService";
import UserHeader from "../../components/user/UserHeader";

export default function StaffRestaurantOrderHistory() {
  const [completedOrders, setCompletedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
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
            ...tableSessionReceipt(session),
            paymentMethod:
              session.paymentMethod === "CASH" ? "cash" : "transfer_qr",
            finalAmount: session.totalAmount,
          })),
        );
      })
      .catch((error) => {
        if (active)
          message.error(
            error?.response?.data?.message ||
              "Không tải được lịch sử phiên bàn",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [minDate, setMinDate] = useState(() => dayjs().startOf("day"));
  const [maxDate, setMaxDate] = useState(() => dayjs().startOf("day"));
  const [page, setPage] = useState(0);
  const filteredOrders = completedOrders
    .filter((order) => {
      const matchSearch =
        order.orderCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.tableName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchMethod =
        selectedMethod === "all" || order.paymentMethod === selectedMethod;
      const date = dayjs(order.completedAt || order.startedAt);
      return (
        matchSearch &&
        matchMethod &&
        (!minDate || !date.isBefore(dayjs(minDate).startOf("day"))) &&
        (!maxDate || !date.isAfter(dayjs(maxDate).endOf("day")))
      );
    })
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  return (
    <div className="sroh-container">
      <UserHeader
        title="Lịch sử gọi món tại nhà hàng"
        description="Theo dõi các đợt gọi món và thời gian hoàn tất thanh toán"
      />

      <ConsoleDateFilter
        search={searchQuery}
        onSearch={(value) => {
          setSearchQuery(value);
          setPage(0);
        }}
        placeholder="Tìm mã đơn, tên bàn..."
        minDate={minDate}
        maxDate={maxDate}
        onMinDate={(value) => {
          setMinDate(value);
          setPage(0);
        }}
        onMaxDate={(value) => {
          setMaxDate(value);
          setPage(0);
        }}
      >
        <Select
          value={selectedMethod}
          onChange={(value) => {
            setSelectedMethod(value);
            setPage(0);
          }}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "cash", label: "Tiền mặt" },
            { value: "transfer_qr", label: "Chuyển khoản" },
          ]}
        />
      </ConsoleDateFilter>
      <div className="sroh-split-layout sroh-list-wrapper">
        <div className="sroh-list-column">
          <Spin spinning={loading} tip="Đang tải lịch sử gọi món...">
            <div style={{ minHeight: loading ? 96 : undefined }}>
              {!loading && filteredOrders.length > 0
                ? filteredOrders.slice(page * 5, page * 5 + 5).map((order) => {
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
                          {dayjs(order.startedAt).format("HH:mm DD/MM/YYYY")} →{" "}
                          {dayjs(order.completedAt).format("HH:mm DD/MM/YYYY")}{" "}
                          ({order.durationMinutes}p)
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
                          Lần {b.batchNumber}:{" "}
                          {dayjs(b.timestamp).format("HH:mm DD/MM/YYYY")}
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
                : !loading && (
                    <Empty description="Không có đơn hàng phù hợp" />
                  )}
            </div>
          </Spin>
        </div>
      </div>

      <AppPagination
        page={page}
        size={5}
        total={filteredOrders.length}
        onChange={setPage}
      />
      <Modal
        title={
          selectedOrder
            ? `Chi tiết ${selectedOrder.orderCode}`
            : "Chi tiết đơn hàng"
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        width={700}
        footer={<Button onClick={() => setIsModalOpen(false)}>Đóng</Button>}
      >
        {selectedOrder && <Receipt record={selectedOrder} />}
      </Modal>
    </div>
  );
}
