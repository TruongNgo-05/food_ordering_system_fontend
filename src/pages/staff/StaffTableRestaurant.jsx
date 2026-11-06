import { buildTablePlan, canCheckIn } from "../../utils/staffTablePlan";
import React, { useCallback, useEffect, useState, useRef } from "react";
import { Input, Select, message } from "antd";
import sepayService from "../../services/sepayService";
import tablesStaffService from "../../services/staff/tablesStaffService";
import orderStaffService from "../../services/staff/orderStaffService";
import bookingStaffService from "../../services/staff/bookingStaffService";
import StatsCards from "../../components/common/StatsCards";
import UserHeader from "../../components/user/UserHeader";
import StaffTableOrderModal from "../../components/modal/staff/StaffTableOrderModal";
import {
  CoffeeOutlined,
  LockOutlined,
  UnlockOutlined,
  PlusOutlined,
  CloseOutlined,
  FileTextOutlined,
  QrcodeOutlined,
  DollarOutlined,
  SwapOutlined,
  PrinterOutlined,
  CheckOutlined,
  FireOutlined,
} from "@ant-design/icons";

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getOffsetDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const formatVND = (num) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    num || 0,
  );

const normalizeOrderBatches = (order) => {
  const groups = order?.orderGroups || order?.groups;
  if (Array.isArray(groups) && groups.length > 0) {
    return groups.map((group, index) => ({
      id: group.orderCode || `order-group-${index}`,
      batchNumber: index + 1,
      timestamp: group.createdAt || group.orderedAt || "",
      items: (group.items || []).map((item, itemIndex) => ({
        id: item.id || item.foodId || `order-item-${index}-${itemIndex}`,
        name: item.foodName || item.name || "Món ăn",
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 0),
        status: item.status?.toLowerCase(),
      })),
    }));
  }

  if (!Array.isArray(order?.items) || order.items.length === 0) return [];

  return [
    {
      id: order.orderCode || order.orderId || "order-items",
      batchNumber: 1,
      timestamp: order.createdAt || order.orderedAt || "",
      items: order.items.map((item, index) => ({
        id: item.id || item.foodId || `order-item-${index}`,
        name: item.foodName || item.name || "Món ăn",
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 0),
        status: item.status?.toLowerCase(),
      })),
    },
  ];
};

const formatCashInput = (value) => {
  const digits = String(value).replace(/\D/g, "");
  return digits ? Number(digits).toLocaleString("vi-VN") : "";
};

/* ==========================================================================
   2. GIAO DIỆN COMPONENT CHÍNH
   ========================================================================== */
const formatDateTime = (value) => {
  if (!value) return "—";

  // Rút phần giây lẻ về tối đa 3 chữ số để trình duyệt đọc ổn định.
  const normalized = String(value).replace(/(\.\d{3})\d+/, "$1");

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("vi-VN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};
export default function StaffTableRestaurant() {
  const [tables, setTables] = useState([]);
  const [confirmedReservations, setConfirmedReservations] = useState([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTable, setSearchTable] = useState("");

  // Modals
  const [selectedTable, setSelectedTable] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMoveTableModal, setShowMoveTableModal] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [tableOrderDetail, setTableOrderDetail] = useState(null);
  const [loadingTableOrderDetail, setLoadingTableOrderDetail] = useState(false);
  const [currentBillData, setCurrentBillData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("sepay");
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [cashReceived, setCashReceived] = useState("");
  const [moveTargetTableId, setMoveTargetTableId] = useState("");

  const [resDateFilter, setResDateFilter] = useState("today");
  const loadVersion = useRef(0);

  const loadTablesFromApi = useCallback(async () => {
    const version = ++loadVersion.current;
    try {
      const response = await tablesStaffService.getAllTableStaff();
      if (version !== loadVersion.current) return;
      const apiTables = response?.data?.data || [];
      const bookings = apiTables.flatMap((table) =>
        (table.reservations || []).map((r) => ({
          id: String(r.id),
          tableId: String(table.id),
          tableName: String(table.tableNumber).startsWith("Bàn")
            ? table.tableNumber
            : `Bàn ${table.tableNumber}`,
          customerName: r.customerName,
          phone: r.customerPhone,
          bookingDate: r.reservationTime?.slice(0, 10),
          bookingTime: r.reservationTime?.slice(11, 16),
          note: r.note || "",
          status: "confirmed",
        })),
      );
      setTables(
        apiTables.map((table) => ({
          ...table,
          id: String(table.id),
          tableNumber: String(table.tableNumber),
          name: String(table.tableNumber).startsWith("Bàn")
            ? table.tableNumber
            : `Bàn ${table.tableNumber}`,
          status: table.currentSession ? "occupied" : "available",
          apiOrderId: table.orderId,
          apiTotalPrice: table.totalPrice,
        })),
      );
      setConfirmedReservations(bookings);
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          "Không tải được sơ đồ bàn và lịch đặt",
      );
    }
  }, []);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void loadTablesFromApi();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [loadTablesFromApi]);

  useEffect(() => {
    if (!showItemsModal || !selectedTable?.apiOrderId) {
      setTableOrderDetail(null);
      return;
    }

    let active = true;
    const loadTableOrderDetail = async () => {
      try {
        setLoadingTableOrderDetail(true);
        const response = await tablesStaffService.getSession(selectedTable.id);
        const order = response?.data?.data || response?.data || {};
        if (active) {
          setTableOrderDetail({
            tableId: selectedTable.id,
            batches: order.batches || [],
          });
        }
      } catch (error) {
        if (active) {
          setTableOrderDetail(null);
          message.error(
            error?.response?.data?.message || "Không tải được món đã gọi",
          );
        }
      } finally {
        if (active) setLoadingTableOrderDetail(false);
      }
    };

    void loadTableOrderDetail();
    return () => {
      active = false;
    };
  }, [selectedTable, showItemsModal]);

  const getSessionTotal = (session) => {
    if (session?.totalAmount != null) return Number(session.totalAmount);
    if (!session || !session.batches) return 0;
    return session.batches.reduce((sum, batch) => {
      return (
        sum +
        batch.items.reduce((bSum, item) => bSum + item.price * item.quantity, 0)
      );
    }, 0);
  };

  const handleSeatCustomer = async (tableId) => {
    try {
      await tablesStaffService.receiveCustomer(tableId);
      await loadTablesFromApi();
      message.success("Đã mở bàn");
    } catch (error) {
      message.error(error?.response?.data?.message || "Không thể mở bàn");
    }
  };

  const handleCheckinReservation = async (res) => {
    try {
      await tablesStaffService.checkInReservation(res.id);
      await loadTablesFromApi();
      message.success("Đã tiếp nhận khách");
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không thể tiếp nhận khách",
      );
    }
  };

  const openMoveTableModal = (table) => {
    setSelectedTable(table);
    setMoveTargetTableId("");
    setShowMoveTableModal(true);
  };

  const handleMoveTable = async () => {
    if (!selectedTable || !moveTargetTableId) return;
    try {
      await tablesStaffService.moveTable(selectedTable.id, moveTargetTableId);
      await loadTablesFromApi();
      setShowMoveTableModal(false);
      setSelectedTable(null);
      setMoveTargetTableId("");
      message.success("Đã chuyển phiên sang bàn mới");
    } catch (error) {
      message.error(error?.response?.data?.message || "Không thể đổi bàn");
    }
  };

  const openPaymentModal = async (table) => {
    try {
      const response = await tablesStaffService.getSession(table.id);
      const session = response.data?.data;
      if (!session?.orderId) {
        message.warning("Phiên chưa gọi món");
        return;
      }
      setSelectedTable({ ...table, currentSession: session });
      setPaymentMethod("cash");
      setCashReceived("");
      setShowPaymentModal(true);
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không tải được phiên bàn",
      );
    }
  };

  const selectTransfer = async () => {
    setPaymentBusy(true);
    try {
      const response = await tablesStaffService.checkoutTable(
        selectedTable.id,
        {
          sessionId: selectedTable.currentSession.id,
          paymentMethod: "TRANSFER",
          transferConfirmed: false,
        },
      );
      setSelectedTable((table) => ({
        ...table,
        currentSession: response.data.data,
      }));
      setPaymentMethod("sepay");
    } catch (error) {
      message.error(error?.response?.data?.message || "Không tạo được QR");
    } finally {
      setPaymentBusy(false);
    }
  };

  const paymentTableId = selectedTable?.id;
  const paymentSessionId = selectedTable?.currentSession?.id;
  const paymentOrderCode = selectedTable?.currentSession?.orderCode;
  useEffect(() => {
    if (!showPaymentModal || paymentMethod !== "sepay" || !paymentOrderCode)
      return;
    let cancelled = false;
    let inFlight = false;
    let finished = false;
    const checkPayment = async () => {
      if (cancelled || inFlight || finished) return;
      inFlight = true;
      try {
        const response = await sepayService.getPaymentStatus(paymentOrderCode);
        if (cancelled || response.data?.paymentStatus !== "PAID") return;
        const history = await tablesStaffService.history();
        if (cancelled) return;
        const session = (history.data?.data || []).find(
          (s) =>
            String(s.id) === String(paymentSessionId) &&
            String(s.tableId) === String(paymentTableId),
        );
        if (!session || session.paymentMethod !== "TRANSFER") return;
        finished = true;
        setCurrentBillData({
          billNo: session.orderCode,
          tableName: session.tableNumber,
          startedAt: session.startedAt,
          paidAt: session.endedAt,
          paymentMethod: "Chuyển khoản",
          totalAmount: session.totalAmount,
          batches: session.batches,
          cashReceived: null,
          changeAmount: null,
        });
        setShowPaymentModal(false);
        setShowBillModal(true);
        setCashReceived("");
        message.success("Đã nhận chuyển khoản và đóng phiên bàn");
        void loadTablesFromApi();
      } catch (error) {
        // Retry on the next tick, without repeatedly showing error notifications.
        console.error("Không kiểm tra được thanh toán bàn:", error);
      } finally {
        inFlight = false;
      }
    };
    void checkPayment();
    const timer = window.setInterval(checkPayment, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [
    showPaymentModal,
    paymentMethod,
    paymentOrderCode,
    paymentSessionId,
    paymentTableId,
    loadTablesFromApi,
  ]);

  const handleCompletePayment = async (table, method) => {
    if (paymentBusy || paymentMethod !== "cash") return;
    setPaymentBusy(true);
    try {
      const response = await tablesStaffService.checkoutTable(table.id, {
        sessionId: table.currentSession.id,
        paymentMethod: paymentMethod === "cash" ? "CASH" : "TRANSFER",
        cashReceived: Number(String(cashReceived).replace(/\D/g, "")),
      });
      const session = response.data.data;
      if (session.status !== "CLOSED") return;
      setCurrentBillData({
        billNo: session.orderCode,
        tableName: table.name,
        startedAt: session.startedAt,
        paidAt: session.endedAt,
        paymentMethod: method,
        totalAmount: session.totalAmount,
        batches: session.batches,
        cashReceived: session.cashReceived,
        changeAmount: session.changeAmount,
      });
      setShowPaymentModal(false);
      setShowBillModal(true);
      setCashReceived("");
      await loadTablesFromApi();
      message.success("Đã thanh toán và đóng phiên bàn");
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không thể thanh toán bàn",
      );
    } finally {
      setPaymentBusy(false);
    }
  };

  const handleConfirmPayment = () => {
    const total = getSessionTotal(selectedTable.currentSession);
    const received = Number(String(cashReceived).replace(/\D/g, ""));

    if (paymentMethod === "cash" && received < total) {
      return;
    }

    handleCompletePayment(
      selectedTable,
      paymentMethod === "sepay" ? "Chuyển khoản" : "Tiền mặt",
    );
  };

  const handleMarkItemServed = async (tableId, batchId, itemId) => {
    try {
      await tablesStaffService.markServed(
        tableId,
        selectedTable.currentSession.id,
        itemId,
      );
      const response = await tablesStaffService.getSession(tableId);
      setSelectedTable((table) => ({
        ...table,
        currentSession: response.data.data,
      }));
      setTableOrderDetail({ tableId, batches: response.data.data.batches });
      await loadTablesFromApi();
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không cập nhật được món",
      );
    }
  };

  const selectedDate =
    resDateFilter === "today"
      ? getTodayStr()
      : resDateFilter === "tomorrow"
        ? getOffsetDate(1)
        : resDateFilter;
  const reservationDateLabel =
    resDateFilter === "all" ? "Tất cả" : selectedDate;
  const { reservations: sortedReservations, tables: visibleTables } =
    buildTablePlan(tables, confirmedReservations, selectedDate);
  const getReservationSoonStatus = canCheckIn;
  const filteredTables = visibleTables.filter(
    (t) =>
      (statusFilter === "all" ||
        (statusFilter === "reserved"
          ? t.dayBookings.length > 0
          : t.status === statusFilter)) &&
      t.name.toLowerCase().includes(searchTable.toLowerCase()),
  );
  const availableCount = visibleTables.filter(
    (t) => t.status === "available",
  ).length;
  const occupiedCount = visibleTables.filter(
    (t) => t.status === "occupied",
  ).length;
  const reservedCount = visibleTables.filter(
    (t) => t.dayBookings.length,
  ).length;

  const statusCards = [
    {
      title: "🟢 Bàn trống",
      value: availableCount,
      suffix: "bàn",
      onClick: () =>
        setStatusFilter(statusFilter === "available" ? "all" : "available"),
    },
    {
      title: "🔴 Đang phục vụ",
      value: occupiedCount,
      suffix: "bàn",
      onClick: () =>
        setStatusFilter(statusFilter === "occupied" ? "all" : "occupied"),
    },
    {
      title: "🟡 Có lịch ngày đang xem",
      value: reservedCount,
      suffix: "bàn",
      onClick: () =>
        setStatusFilter(statusFilter === "reserved" ? "all" : "reserved"),
    },
  ];

  return (
    <div className="str-container">
      <UserHeader
        title="Sơ đồ bàn"
        description="Tiếp nhận khách, theo dõi món và thanh toán tại một nơi. Lịch đã xác nhận tự hủy khi khách trễ 30 phút."
        handleAdd={() => void loadTablesFromApi()}
        buttonText="Làm mới sơ đồ bàn"
      />

      <div className="str-planning-toolbar">
        <div>
          <span className="str-toolbar-caption">LỊCH ĐẶT BÀN</span>
          <label htmlFor="table-plan-date">Chọn ngày xem lịch</label>
        </div>
        <div className="str-date-controls">
          <input
            id="table-plan-date"
            type="date"
            value={resDateFilter === "all" ? "" : selectedDate}
            onChange={(event) =>
              setResDateFilter(event.target.value || "today")
            }
          />
          <div className="str-date-presets">
            {[
              ["today", "Hôm nay"],
              ["tomorrow", "Ngày mai"],
              ["all", "Tất cả"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={resDateFilter === value}
                onClick={() => setResDateFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <StatsCards items={statusCards} />

      {/* SƠ ĐỒ LƯỚI BÀN */}
      <section className="str-section">
        <div className="str-section-header">
          <h2 className="str-section-title">
            <CoffeeOutlined /> Sơ Đồ Toàn Bộ Nhà Hàng ({filteredTables.length}{" "}
            bàn)
          </h2>
          <Input
            placeholder="Tìm theo tên bàn..."
            value={searchTable}
            onChange={(e) => setSearchTable(e.target.value)}
            className="str-search-input"
          />
        </div>

        <div className="str-map-legend">
          <span>
            <i className="is-available" /> Bàn trống
          </span>
          <span>
            <i className="is-occupied" /> Đang phục vụ
          </span>
          <span>
            <i className="is-reserved" /> Có lịch đặt
          </span>
          <small>
            Trạng thái phục vụ hiện tại · Lịch đặt theo ngày đã chọn
          </small>
        </div>
        {!filteredTables.length && (
          <div className="str-empty-state">
            Không có bàn phù hợp với bộ lọc. Hãy thử tên bàn khác hoặc chọn lại
            trạng thái.
          </div>
        )}
        <div className="str-table-grid">
          {filteredTables.map((table) => {
            const isAvailable = table.status === "available";
            const isOccupied = table.status === "occupied";
            const isReserved = table.status === "reserved";

            const total = getSessionTotal(table.currentSession);
            const batchCount = table.currentSession?.batches?.length || 0;
            const hasUncookedItems = table.currentSession?.batches?.some(
              (batch) => batch.items?.some((item) => item.status !== "served"),
            );
            const resInfo =
              table.dayBookings.find((r) => getReservationSoonStatus(r)) ||
              table.dayBookings[0];
            const isBookingSoon =
              !isOccupied && getReservationSoonStatus(resInfo);
            const isOpenTable = isAvailable || isReserved;

            return (
              <div
                key={table.id}
                className={`str-table-card ${table.status}`}
                onClick={() => {
                  if (isOccupied) {
                    setSelectedTable(table);
                    setShowItemsModal(true);
                  }
                }}
                style={{ cursor: isOccupied ? "pointer" : "default" }}
              >
                <div>
                  <div className="str-table-card-top">
                    <span className="str-table-name">
                      {table.tableNumber || table.name}
                    </span>
                    <span className="str-table-cap">
                      {table.capacity} khách
                    </span>
                  </div>

                  <div className="str-table-illustration" aria-hidden="true">
                    <span />
                    <span />
                    <div>{table.tableNumber || table.id}</div>
                    <span />
                    <span />
                  </div>
                  <div className="str-table-body">
                    {(isOpenTable || isBookingSoon) && (
                      <>
                        <span
                          className={`str-table-badge ${isReserved ? "str-badge-yellow" : "str-badge-green"}`}
                        >
                          {isBookingSoon ? (
                            <LockOutlined style={{ marginRight: "4px" }} />
                          ) : (
                            <UnlockOutlined style={{ marginRight: "4px" }} />
                          )}
                          {isBookingSoon
                            ? "Đang giữ bàn"
                            : isReserved
                              ? "Có lịch đặt"
                              : "Bàn trống hiện tại"}
                        </span>
                      </>
                    )}

                    {isOccupied && (
                      <div>
                        <span className="str-table-badge str-badge-red">
                          Đang phục vụ
                        </span>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "11px",
                            fontWeight: "bold",
                          }}
                        >
                          <span>{batchCount} lần gọi</span>
                          <span>
                            Phiên #{table.currentSession?.id} ·{" "}
                            {table.currentSession?.startedAt?.slice(11, 16)}
                          </span>
                        </div>
                        <div className="str-table-price">
                          {total === 0 ? "Khách đang gọi đồ" : formatVND(total)}
                        </div>
                        {hasUncookedItems && (
                          <div className="str-table-order-alert">
                            <FireOutlined /> {table.name}: món chưa nấu
                          </div>
                        )}
                      </div>
                    )}

                    {table.dayBookings.map((booking) => (
                      <div
                        key={booking.id}
                        style={{ fontSize: "12px", marginTop: "8px" }}
                      >
                        <b>
                          {booking.bookingDate} {booking.bookingTime}
                        </b>{" "}
                        · {booking.customerName} · {booking.phone}
                        <div>
                          {getReservationSoonStatus(booking)
                            ? "Trong giờ tiếp nhận"
                            : new Date(
                                  `${booking.bookingDate}T${booking.bookingTime}:00`,
                                ) < new Date()
                              ? "Quá giờ — kiểm tra và xử lý trong Quản lý đặt bàn"
                              : "Lịch sắp tới"}
                        </div>
                        <button
                          className="str-btn-card str-btn-yellow"
                          disabled={
                            isOccupied || !getReservationSoonStatus(booking)
                          }
                          onClick={(event) => {
                            event.stopPropagation();
                            handleCheckinReservation(booking);
                          }}
                        >
                          Nhận khách đặt bàn
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="str-table-actions">
                  {isOpenTable && (
                    <button
                      className="str-btn-card str-btn-green"
                      disabled={!table.walkInAllowed}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSeatCustomer(table.id);
                      }}
                    >
                      {table.walkInAllowed
                        ? "Nhận khách vãng lai"
                        : "Đang giữ bàn — không nhận vãng lai"}
                    </button>
                  )}

                  {isOccupied && (
                    <div className="str-table-occupied-actions">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedTable(table);
                          setShowItemsModal(true);
                        }}
                        className="str-btn-card str-btn-outline"
                      >
                        <FileTextOutlined /> {batchCount} lần gọi
                      </button>
                      {!table.currentSession?.batches?.length && (
                        <button
                          className="str-btn-card str-btn-outline"
                          onClick={async (event) => {
                            event.stopPropagation();
                            try {
                              await tablesStaffService.cancelReceive(table.id);
                              await loadTablesFromApi();
                              message.success("Đã hủy phiên chưa gọi món");
                            } catch (error) {
                              message.error(
                                error?.response?.data?.message ||
                                  "Không thể hủy phiên",
                              );
                            }
                          }}
                        >
                          Hủy tiếp nhận
                        </button>
                      )}
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          openPaymentModal(table);
                        }}
                        className="str-btn-card str-btn-red"
                      >
                        <DollarOutlined /> Thanh Toán
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DANH SÁCH ĐẶT BÀN THEO THỜI GIAN */}
      <section className="str-res-box">
        <div className="str-section-header">
          <div>
            <h2 className="str-section-title" style={{ fontSize: "15px" }}>
              DANH SÁCH ĐẶT BÀN ĐÃ ĐƯỢC XÁC NHẬN ({reservationDateLabel})
            </h2>
            <p
              style={{ margin: "4px 0 0", fontSize: "12px", color: "#78716c" }}
            >
              Dữ liệu lấy từ Quản lý đặt bàn • Sắp xếp theo ngày &amp; giờ hẹn
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "8px",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "6px",
                padding: "4px",
                background: "#f5f5f4",
                borderRadius: "8px",
                border: "1px solid #d6d3d1",
              }}
            >
              {[
                { label: "Tất cả", value: "all" },
                { label: "Hôm nay", value: "today" },
                { label: "Ngày mai", value: "tomorrow" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setResDateFilter(option.value)}
                  className="str-btn-card"
                  style={{
                    padding: "6px 10px",
                    minWidth: "82px",
                    background:
                      resDateFilter === option.value ? "#d4af37" : "#fff",
                    color: resDateFilter === option.value ? "#fff" : "#292524",
                    border:
                      resDateFilter === option.value
                        ? "1px solid #d4af37"
                        : "1px solid #d6d3d1",
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="str-table-wrapper">
          <table className="str-table">
            <thead>
              <tr>
                <th>BÀN</th>
                <th>NGƯỜI ĐẶT &amp; SĐT</th>
                <th>GIỜ &amp; NGÀY HẸN</th>
                <th>TRẠNG THÁI</th>
                <th>GHI CHÚ</th>
              </tr>
            </thead>
            <tbody>
              {!sortedReservations.length && (
                <tr>
                  <td colSpan={5} className="str-empty-state">
                    Chưa có lịch đặt đã xác nhận trong ngày đang xem.
                  </td>
                </tr>
              )}
              {sortedReservations.map((res) => (
                <tr key={res.id}>
                  <td>
                    <b>{res.tableName}</b>
                  </td>
                  <td>
                    <div>
                      <b>{res.customerName}</b>
                    </div>
                    <div style={{ color: "#78716c", fontSize: "11px" }}>
                      {res.phone}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: "bold", color: "#1d4ed8" }}>
                      {res.bookingTime}
                    </div>
                    <div style={{ color: "#78716c", fontSize: "11px" }}>
                      {res.bookingDate}
                    </div>
                  </td>
                  <td>
                    {getReservationSoonStatus(res) ? (
                      <span className="str-table-badge str-badge-yellow">
                        <LockOutlined style={{ marginRight: "4px" }} /> Đang giữ
                        bàn
                      </span>
                    ) : (
                      <span className="str-table-badge str-badge-green">
                        <UnlockOutlined style={{ marginRight: "4px" }} /> Đã xác
                        nhận
                      </span>
                    )}
                  </td>
                  <td style={{ color: "#78716c" }}>{res.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL DANH SÁCH MÓN CỦA BÀN */}
      {showItemsModal && selectedTable && (
        <div className="str-modal-overlay">
          <div className="str-modal-card">
            <div className="str-modal-header">
              <h3 className="str-modal-title">
                Món đã gọi: {selectedTable.name}
              </h3>
              <button
                onClick={() => setShowItemsModal(false)}
                className="str-btn-close"
              >
                <CloseOutlined />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "12px",
              }}
            >
              <button
                onClick={() => {
                  setShowItemsModal(false);
                  setShowOrderModal(true);
                }}
                className="str-btn-card str-btn-outline"
              >
                <PlusOutlined /> Thêm món
              </button>
              <button
                onClick={() => {
                  setShowItemsModal(false);
                  openMoveTableModal(selectedTable);
                }}
                className="str-btn-card str-btn-outline"
              >
                <SwapOutlined /> Đổi bàn
              </button>
            </div>

            <div style={{ maxHeight: "420px", overflowY: "auto" }}>
              {loadingTableOrderDetail ? (
                <div style={{ padding: "24px 0", textAlign: "center" }}>
                  Đang tải món đã gọi...
                </div>
              ) : (
                (tableOrderDetail?.tableId === selectedTable.id
                  ? tableOrderDetail.batches
                  : selectedTable.currentSession?.batches || []
                ).map((batch) => (
                  <div
                    key={batch.id}
                    style={{
                      borderTop: "1px solid var(--border)",
                      paddingTop: "10px",
                      marginTop: "10px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        fontWeight: 800,
                      }}
                    >
                      <span>Lần gọi {batch.batchNumber}</span>
                      <span>{formatDateTime(batch.timestamp)}</span>
                    </div>

                    {batch.items?.length ? (
                      batch.items.map((item) => {
                        const isServed = item.status === "served";

                        return (
                          <div
                            key={item.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "10px",
                              padding: "9px 0",
                              borderBottom: "1px solid #f5f5f4",
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 700,
                                }}
                              >
                                {item.name} x{item.quantity}
                              </div>
                              <div
                                style={{
                                  color: "#78716c",
                                  fontSize: "11px",
                                  marginTop: "2px",
                                }}
                              >
                                {formatVND(item.price * item.quantity)}
                              </div>
                            </div>
                            <button
                              onClick={() =>
                                !isServed &&
                                handleMarkItemServed(
                                  selectedTable.id,
                                  batch.id,
                                  item.id,
                                )
                              }
                              disabled={isServed}
                              className={`str-btn-card ${
                                isServed ? "str-btn-green" : "str-btn-outline"
                              }`}
                              style={{
                                width: "auto",
                                minWidth: "105px",
                                padding: "6px 8px",
                                cursor: isServed ? "default" : "pointer",
                              }}
                            >
                              <FireOutlined />
                              {isServed ? "Đã ra món" : "Đang nấu"}
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <div
                        style={{
                          color: "var(--muted)",
                          fontSize: "11px",
                          padding: "10px 0",
                        }}
                      >
                        Chưa có món trong lần gọi này
                      </div>
                    )}
                  </div>
                ))
              )}
              {!loadingTableOrderDetail &&
                tableOrderDetail?.tableId === selectedTable.id &&
                tableOrderDetail.batches.length === 0 && (
                  <div style={{ padding: "24px 0", textAlign: "center" }}>
                    Chưa có món nào được gọi.
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      <StaffTableOrderModal
        open={showOrderModal}
        table={
          selectedTable && {
            ...selectedTable,
            tableNumber: selectedTable.tableNumber || selectedTable.id,
          }
        }
        onClose={(changed) => {
          setShowOrderModal(false);
          if (changed) void loadTablesFromApi();
        }}
      />

      {/* MODAL ĐỔI BÀN */}
      {showMoveTableModal && selectedTable && (
        <div className="str-modal-overlay">
          <div className="str-modal-card">
            <div className="str-modal-header">
              <h3 className="str-modal-title">Đổi bàn: {selectedTable.name}</h3>
              <button
                onClick={() => setShowMoveTableModal(false)}
                className="str-btn-close"
              >
                <CloseOutlined />
              </button>
            </div>
            <p style={{ fontSize: "12px", color: "var(--muted)" }}>
              Lịch sử các lần gọi món sẽ được chuyển sang bàn mới.
            </p>
            <Select
              className="str-form-select"
              style={{ width: "100%" }}
              value={moveTargetTableId}
              placeholder="Chọn bàn trống"
              onChange={setMoveTargetTableId}
              options={tables
                .filter(
                  (table) =>
                    table.walkInAllowed &&
                    table.capacity >=
                      (selectedTable.currentSession?.guestCount || 0),
                )
                .map((table) => ({
                  value: table.id,
                  label: `${table.name} (${table.capacity} chỗ)`,
                }))}
            />
            <button
              onClick={handleMoveTable}
              disabled={!moveTargetTableId}
              className="str-btn-card str-btn-green"
              style={{ marginTop: "12px", padding: "10px" }}
            >
              <CheckOutlined /> Xác nhận đổi bàn
            </button>
          </div>
        </div>
      )}

      {/* MODAL THU NGÂN */}
      {showPaymentModal && selectedTable && (
        <div className="str-modal-overlay">
          <div className="str-modal-card">
            <div className="str-modal-header">
              <h3 className="str-modal-title">
                Quầy Thu Ngân: {selectedTable.name}
              </h3>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="str-btn-close"
              >
                <CloseOutlined />
              </button>
            </div>
            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "12px",
                marginBottom: "16px",
                maxHeight: "220px",
                overflowY: "auto",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  marginBottom: "8px",
                }}
              >
                LỊCH SỬ GỌI MÓN
              </div>
              {(selectedTable.currentSession?.batches || []).map((batch) => (
                <div
                  key={batch.id}
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: "8px",
                    marginTop: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    <span>Lần gọi {batch.batchNumber}</span>
                    <span>{formatDateTime(batch.timestamp)}</span>
                  </div>
                  {batch.items?.length ? (
                    batch.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                          fontSize: "11px",
                          marginTop: "5px",
                        }}
                      >
                        <span>
                          {item.name} x{item.quantity}
                        </span>
                        <span>{formatVND(item.price * item.quantity)}</span>
                      </div>
                    ))
                  ) : (
                    <div
                      style={{
                        color: "var(--muted)",
                        fontSize: "11px",
                        marginTop: "5px",
                      }}
                    >
                      Chưa có món trong lần gọi này
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div
              style={{
                background: "#fff1f2",
                padding: "16px",
                borderRadius: "12px",
                textAlign: "center",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  color: "#9f1239",
                  fontWeight: "bold",
                }}
              >
                TỔNG TIỀN PHẢI THU
              </div>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: "900",
                  color: "#9f1239",
                  marginTop: "4px",
                }}
              >
                {formatVND(getSessionTotal(selectedTable.currentSession))}
              </div>
            </div>
            <div className="str-payment-options">
              <label className="str-payment-option">
                <input
                  type="radio"
                  name="table-payment-method"
                  checked={paymentMethod === "sepay"}
                  onChange={selectTransfer}
                />
                <QrcodeOutlined /> Chuyển khoản ngân hàng
              </label>
              <label className="str-payment-option">
                <input
                  type="radio"
                  name="table-payment-method"
                  checked={paymentMethod === "cash"}
                  onChange={() => {
                    setPaymentMethod("cash");
                  }}
                />
                <DollarOutlined /> Thanh toán bằng tiền mặt
              </label>
            </div>

            {paymentMethod === "sepay" && (
              <div className="str-payment-qr">
                <img
                  src={selectedTable.currentSession?.paymentUrl}
                  alt={`QR SePay ${selectedTable.name}`}
                />
                <span>
                  Quét QR chuyển khoản ·{" "}
                  {selectedTable.currentSession?.orderCode}
                </span>
                <p>
                  Đang chờ SePay xác nhận. Hệ thống tự cập nhật khi nhận đủ
                  tiền, đúng mã đơn.
                </p>
              </div>
            )}

            {paymentMethod === "cash" && (
              <div className="str-cash-payment">
                <label htmlFor="cash-received">Tiền khách đưa</label>
                <input
                  id="cash-received"
                  type="text"
                  inputMode="numeric"
                  min={getSessionTotal(selectedTable.currentSession)}
                  value={cashReceived}
                  onChange={(event) =>
                    setCashReceived(formatCashInput(event.target.value))
                  }
                  placeholder="Nhập số tiền khách đưa"
                />
                <div>
                  Tiền thối:{" "}
                  {formatVND(
                    Math.max(
                      0,
                      Number(String(cashReceived).replace(/\D/g, "")) -
                        getSessionTotal(selectedTable.currentSession),
                    ),
                  )}
                </div>
              </div>
            )}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <button
                onClick={handleConfirmPayment}
                disabled={
                  paymentBusy ||
                  paymentMethod === "sepay" ||
                  (paymentMethod === "cash" &&
                    Number(String(cashReceived).replace(/\D/g, "")) <
                      getSessionTotal(selectedTable.currentSession))
                }
                className="str-btn-card str-btn-green"
                style={{ padding: "10px" }}
              >
                <CheckOutlined style={{ marginRight: "6px" }} />{" "}
                {paymentMethod === "sepay"
                  ? "Đang chờ chuyển khoản..."
                  : "Xác nhận thanh toán tiền mặt"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL IN HÓA ĐƠN */}
      {showBillModal && currentBillData && (
        <div className="str-modal-overlay">
          <div className="str-modal-card" style={{ maxWidth: "360px" }}>
            <div className="str-bill-paper">
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: "bold", fontSize: "14px" }}>
                  NHÀ HÀNG ẨM THỰC VIỆT
                </div>
                <div style={{ fontSize: "10px", color: "#78716c" }}>
                  Hotline: 1900.6868
                </div>
                <div style={{ fontWeight: "bold", marginTop: "6px" }}>
                  PHIẾU THANH TOÁN (BILL)
                </div>
                <div style={{ fontSize: "10px", color: "#78716c" }}>
                  Số: {currentBillData.billNo}
                </div>
              </div>
              <div className="str-bill-dashed" />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                }}
              >
                <span>
                  Bàn: <b>{currentBillData.tableName}</b>
                </span>
                <span>{currentBillData.paymentMethod}</span>
              </div>
              <div className="str-bill-dashed" />
              <div style={{ maxHeight: "180px", overflowY: "auto" }}>
                {currentBillData.batches
                  ?.flatMap((b) => b.items)
                  .map((it, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "11px",
                        margin: "4px 0",
                      }}
                    >
                      <span>
                        {it.name} x{it.quantity}
                      </span>
                      <b>{formatVND(it.price * it.quantity)}</b>
                    </div>
                  ))}
              </div>
              <div className="str-bill-dashed" />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontWeight: "bold",
                  fontSize: "13px",
                }}
              >
                <span>TỔNG TIỀN:</span>
                <span>{formatVND(currentBillData.totalAmount)}</span>
              </div>
              <div
                style={{
                  textAlign: "center",
                  marginTop: "10px",
                  fontSize: "10px",
                  color: "#78716c",
                }}
              >
                Cảm ơn Quý khách &amp; Hẹn gặp lại!
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              <button
                onClick={() => window.print()}
                className="str-btn-card str-btn-yellow"
                style={{ flex: 1, padding: "8px" }}
              >
                <PrinterOutlined style={{ marginRight: "4px" }} /> In Ngay
              </button>
              <button
                onClick={() => setShowBillModal(false)}
                className="str-btn-card str-btn-outline"
                style={{ flex: 1, padding: "8px" }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
