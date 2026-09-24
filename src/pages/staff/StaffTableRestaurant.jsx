import React, { useCallback, useEffect, useState } from "react";
import "../../assets/styles/staff/TableRestaurant.css";
import { Input, Select, message } from "antd";
import { getTableOrderDetails } from "../../data/detailOrderTable";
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

/* ==========================================================================
   1. MOCK DATA TÍCH HỢP SẴN TRONG FILE
   ========================================================================== */

export const MOCK_MENU = [
  { id: "m1", name: "Khoai tây lắc phô mai giòn", price: 45000 },
  { id: "m2", name: "Nem rán hải sản Hà Nội (6 cuốn)", price: 75000 },
  { id: "m3", name: "Salad bò sốt chanh leo chua ngọt", price: 69000 },
  { id: "m4", name: "Ba chỉ bò Mỹ ướp sốt tiêu đen", price: 129000 },
  { id: "m5", name: "Bò Wagyu nướng đá sốt nấm Truffle", price: 219000 },
  { id: "m6", name: "Lẩu Thái Tomyum hải sản chua cay", price: 289000 },
  { id: "m7", name: "Lẩu riêu cua bắp bò sườn sụn", price: 319000 },
  { id: "m8", name: "Bia thủ công IPA ướp lạnh", price: 45000 },
  { id: "m9", name: "Trà đào cam sả hạt chia", price: 35000 },
  { id: "m10", name: "Kem dừa sáp Côn Đảo", price: 35000 },
];

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getOffsetDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getFutureBooking = (minutesFromNow) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() + minutesFromNow);
  return {
    bookingDate: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    bookingTime: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  };
};

const yellowReservation = getFutureBooking(120);
const USE_STAFF_TABLE_MOCK =
  import.meta.env.VITE_USE_STAFF_TABLE_MOCK === "true";

export const MOCK_RESERVATIONS = [
  {
    id: "res-03",
    tableId: "T-09",
    tableName: "fd2",
    customerName: "Nguyễn Minh Anh",
    phone: "0901.234.567",
    bookingDate: getTodayStr(),
    bookingTime: "18:30",
    note: "Khách đã đến, chờ nhân viên tiếp nhận",
    status: "arrived_waiting",
  },
  {
    id: "res-01",
    tableId: "T-04",
    tableName: "Bàn 04",
    customerName: "Hoàng Thu Thảo",
    phone: "0912.345.678",
    bookingDate: getTodayStr(),
    bookingTime: "15:00",
    note: "Tiệc sinh nhật gia đình, yêu cầu nến và hoa tươi",
    status: "locked_holding",
  },
  {
    id: "res-02",
    tableId: "T-08",
    tableName: "Bàn 08",
    customerName: "Trần Quốc Huy",
    phone: "0988.777.666",
    ...yellowReservation,
    note: "Tiếp khách đối tác kinh doanh",
    status: "upcoming_waiting",
  },
];

export const MOCK_TABLES = [
  {
    id: "T-01",
    tableNumber: "Bàn 01",
    capacity: 4,
    status: "available",
    activeReservationId: "res-03",
  },
  {
    id: "T-02",
    tableNumber: "f02",
    capacity: 4,
    status: "occupied",
    currentSession: {
      startedAt: "18:15",
      batches: [
        {
          id: "b-1",
          batchNumber: 1,
          timestamp: "18:16",
          items: [
            {
              id: "it-1",
              name: "Ba chỉ bò Mỹ ướp sốt tiêu đen",
              price: 129000,
              quantity: 2,
            },
            {
              id: "it-2",
              name: "Khoai tây lắc phô mai giòn",
              price: 45000,
              quantity: 1,
            },
          ],
        },
        {
          id: "b-2",
          batchNumber: 2,
          timestamp: "18:50",
          items: [
            {
              id: "it-3",
              name: "Bia thủ công IPA ướp lạnh",
              price: 45000,
              quantity: 3,
            },
          ],
        },
      ],
    },
  },
  { id: "T-03", tableNumber: "Bàn 03", capacity: 2, status: "available" },
  {
    id: "T-04",
    tableNumber: "Bàn 04",
    capacity: 4,
    status: "available",
    activeReservationId: "res-01",
  },
  {
    id: "T-05",
    tableNumber: "Bàn 05",
    capacity: 6,
    status: "occupied",
    currentSession: {
      startedAt: "18:40",
      batches: [
        {
          id: "b-5-1",
          batchNumber: 1,
          timestamp: "18:42",
          items: [
            {
              id: "it-4",
              name: "Lẩu Thái Tomyum hải sản chua cay",
              price: 289000,
              quantity: 1,
            },
            {
              id: "it-5",
              name: "Trà đào cam sả hạt chia",
              price: 35000,
              quantity: 4,
            },
          ],
        },
      ],
    },
  },
  {
    id: "T-06",
    tableNumber: "Bàn 06",
    capacity: 4,
    status: "occupied",
    currentSession: {
      startedAt: "17:30",
      batches: [
        {
          id: "b-6-1",
          batchNumber: 1,
          timestamp: "17:32",
          items: [
            {
              id: "it-6",
              name: "Lẩu riêu cua bắp bò sườn sụn",
              price: 319000,
              quantity: 1,
            },
            {
              id: "it-7",
              name: "Salad bò sốt chanh leo chua ngọt",
              price: 69000,
              quantity: 1,
            },
          ],
        },
      ],
    },
  },
  { id: "T-07", tableNumber: "Bàn 07", capacity: 4, status: "available" },
  {
    id: "T-08",
    tableNumber: "Bàn 08",
    capacity: 6,
    status: "available",
    activeReservationId: "res-02",
  },
  {
    id: "T-09",
    tableNumber: "Bàn 09",
    capacity: 8,
    status: "available",
    activeReservationId: "res-03",
  },
  { id: "T-10", tableNumber: "Bàn 10", capacity: 4, status: "available" },
  { id: "T-11", tableNumber: "Bàn 11", capacity: 2, status: "available" },
  { id: "T-12", tableNumber: "Bàn 12", capacity: 10, status: "available" },
].map((table) => ({
  ...table,
  name: table.tableNumber,
}));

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

export default function StaffTableRestaurant() {
  const [tables, setTables] = useState(MOCK_TABLES);
  const [reservations, setReservations] = useState(MOCK_RESERVATIONS);
  const [confirmedReservations, setConfirmedReservations] =
    useState(MOCK_RESERVATIONS);
  const [tableOrderVersion, setTableOrderVersion] = useState(0);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTable, setSearchTable] = useState("");

  // Modals
  const [selectedTable, setSelectedTable] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMoveTableModal, setShowMoveTableModal] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [tableOrderDetail, setTableOrderDetail] = useState(null);
  const [loadingTableOrderDetail, setLoadingTableOrderDetail] = useState(false);
  const [currentBillData, setCurrentBillData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("sepay");
  const [cashReceived, setCashReceived] = useState("");
  const [moveTargetTableId, setMoveTargetTableId] = useState("");

  const [resDateFilter, setResDateFilter] = useState("all");

  const loadTablesFromApi = useCallback(async () => {
    if (USE_STAFF_TABLE_MOCK) return;

    const [tableResult, reservationResult] = await Promise.allSettled([
      tablesStaffService.getAllTableStaff(),
      bookingStaffService.getAllBooking({
        page: 0,
        size: 100,
        status: "CONFIRMED",
      }),
    ]);

    if (tableResult.status === "fulfilled") {
      const apiTables = tableResult.value?.data?.data || [];

      setTables(
        apiTables.map((table) => {
          const tableId = String(table.id);
          const tableNumber = String(table.tableNumber ?? tableId);
          const reservation = table.reservationId
            ? {
                id: String(table.reservationId),
                tableId,
                tableName: tableNumber.startsWith("Bàn")
                  ? tableNumber
                  : `Bàn ${tableNumber}`,
                customerName: table.customerName,
                phone: table.customerPhone,
                bookingDate: table.reservationTime?.slice(0, 10),
                bookingTime: table.reservationTime?.slice(11, 16),
                note: "",
                status: table.reservationStatus?.toLowerCase(),
              }
            : null;

          return {
            id: tableId,
            tableNumber,
            name: tableNumber.startsWith("Bàn")
              ? tableNumber
              : `Bàn ${tableNumber}`,
            capacity: Number(table.capacity || 0),
            status: table.status || "available",
            activeReservationId: reservation?.id || null,
            apiReservation: reservation,
            apiOrderId: table.orderId,
            apiTotalPrice: table.totalPrice,
          };
        }),
      );

      setReservations(
        apiTables
          .filter((table) => table.reservationId)
          .map((table) => ({
            id: String(table.reservationId),
            tableId: String(table.id),
            tableName: table.tableNumber?.startsWith("Bàn")
              ? table.tableNumber
              : `Bàn ${table.tableNumber}`,
            customerName: table.customerName,
            phone: table.customerPhone,
            bookingDate: table.reservationTime?.slice(0, 10),
            bookingTime: table.reservationTime?.slice(11, 16),
            note: "",
            status: table.reservationStatus?.toLowerCase(),
          })),
      );
    } else {
      message.error(
        tableResult.reason?.response?.data?.message ||
          "Không tải được sơ đồ bàn",
      );
    }

    if (reservationResult.status === "fulfilled") {
      const reservationPayload = reservationResult.value?.data;
      const confirmedReservationsData =
        reservationPayload?.data?.content ||
        reservationPayload?.content ||
        (Array.isArray(reservationPayload?.data)
          ? reservationPayload.data
          : []);

      setConfirmedReservations(
        confirmedReservationsData.map((reservation) => ({
          id: String(reservation.id),
          tableName: reservation.tableNumber?.startsWith("Bàn")
            ? reservation.tableNumber
            : `Bàn ${reservation.tableNumber}`,
          customerName: reservation.customerName,
          phone: reservation.customerPhone,
          bookingDate: reservation.reservationTime?.slice(0, 10),
          bookingTime: reservation.reservationTime?.slice(11, 16),
          note: "",
          status: reservation.status?.toLowerCase(),
        })),
      );
    } else {
      message.error(
        reservationResult.reason?.response?.data?.message ||
          "Không tải được danh sách đặt bàn đã xác nhận",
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
        const response = await orderStaffService.getOrderDetail(
          selectedTable.apiOrderId,
        );
        const order = response?.data?.data || response?.data || {};
        if (active) {
          setTableOrderDetail({
            tableId: selectedTable.id,
            batches: normalizeOrderBatches(order),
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

  useEffect(() => {
    const refreshTableOrders = () =>
      setTableOrderVersion((version) => version + 1);
    const intervalId = window.setInterval(refreshTableOrders, 2000);

    window.addEventListener("storage", refreshTableOrders);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("storage", refreshTableOrders);
    };
  }, []);

  const getTableOrderKeys = (table) => [
    ...new Set([
      table.id,
      table.name,
      table.id.replace(/^T-/, ""),
      table.name.replace(/^Bàn\s*/i, ""),
    ]),
  ];

  const getPendingCustomerOrders = (table) => {
    void tableOrderVersion;
    const orders = getTableOrderKeys(table).flatMap((key) =>
      getTableOrderDetails(key),
    );
    return [
      ...new Map(orders.map((order) => [order.orderCode, order])).values(),
    ]
      .sort((first, second) => {
        if (!first.orderedAt || !second.orderedAt) {
          return first.orderNumber - second.orderNumber;
        }
        return new Date(first.orderedAt) - new Date(second.orderedAt);
      })
      .map((order, index) => ({ ...order, orderNumber: index + 1 }));
  };

  const getSessionTotal = (session) => {
    if (!session || !session.batches) return 0;
    return session.batches.reduce((sum, batch) => {
      return (
        sum +
        batch.items.reduce((bSum, item) => bSum + item.price * item.quantity, 0)
      );
    }, 0);
  };

  const handleSeatCustomer = async (tableId) => {
    if (USE_STAFF_TABLE_MOCK) {
      setTables((currentTables) =>
        currentTables.map((table) =>
          table.id === tableId
            ? {
                ...table,
                status: "occupied",
                activeReservationId: null,
                currentSession: {
                  startedAt: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  batches: [],
                },
              }
            : table,
        ),
      );
      message.success("Đã mở bàn (mock)");
      return;
    }

    try {
      await tablesStaffService.receiveCustomer(tableId);
      await loadTablesFromApi();
      message.success("Đã mở bàn");
    } catch (error) {
      message.error(error?.response?.data?.message || "Không thể mở bàn");
    }
    return;
    /*
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: "occupied",
            currentSession: {
              startedAt: new Date().toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              batches: [
                {
                  id: `batch-${Date.now()}-1`,
                  batchNumber: 1,
                  timestamp: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  items: [],
                },
              ],
            },
          };
        }
        return t;
      }),
    ); */
  };

  const handleCheckinReservation = async (res) => {
    if (USE_STAFF_TABLE_MOCK) {
      setTables((currentTables) =>
        currentTables.map((table) =>
          table.id === res.tableId
            ? {
                ...table,
                status: "occupied",
                activeReservationId: null,
                currentSession: {
                  startedAt: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  batches: [],
                },
              }
            : table,
        ),
      );
      setReservations((currentReservations) =>
        currentReservations.map((reservation) =>
          reservation.id === res.id
            ? { ...reservation, status: "checked_in" }
            : reservation,
        ),
      );
      message.success("Đã tiếp nhận khách (mock)");
      return;
    }

    try {
      await tablesStaffService.checkInReservation(res.id);
      await loadTablesFromApi();
      message.success("Đã tiếp nhận khách");
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không thể tiếp nhận khách",
      );
    }
    return;
    /*
    setReservations((prev) =>
      prev.map((r) => (r.id === res.id ? { ...r, status: "checked_in" } : r)),
    );
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === res.tableId) {
          return {
            ...t,
            status: "occupied",
            activeReservationId: null,
            currentSession: {
              startedAt: new Date().toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              guestCount: res.guestCount,
              batches: [
                {
                  id: `batch-${Date.now()}-1`,
                  batchNumber: 1,
                  timestamp: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  items: [],
                },
              ],
            },
          };
        }
        return t;
      }),
    ); */
  };

  const openMoveTableModal = (table) => {
    setSelectedTable(table);
    setMoveTargetTableId("");
    setShowMoveTableModal(true);
  };

  const handleMoveTable = () => {
    if (!selectedTable || !moveTargetTableId) return;

    setTables((prev) =>
      prev.map((table) => {
        if (table.id === selectedTable.id) {
          return {
            ...table,
            status: "available",
            currentSession: null,
            activeReservationId: null,
          };
        }

        if (table.id === moveTargetTableId) {
          return {
            ...table,
            status: "occupied",
            currentSession: selectedTable.currentSession,
            activeReservationId: null,
          };
        }

        return table;
      }),
    );
    setShowMoveTableModal(false);
    setSelectedTable(null);
    setMoveTargetTableId("");
  };

  const openPaymentModal = (table) => {
    setSelectedTable(table);
    setPaymentMethod("sepay");
    setCashReceived("");
    setShowPaymentModal(true);
  };

  const handleCompletePayment = async (table, method) => {
    try {
      await tablesStaffService.checkoutTable(table.id);
      await loadTablesFromApi();
      message.success("Thanh toán bàn thành công");
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Không thể thanh toán bàn",
      );
      return;
    }

    const total = getSessionTotal(table.currentSession);
    const billData = {
      billNo: `HD-${Math.floor(1000 + Math.random() * 9000)}`,
      tableName: table.name,
      guestCount: table.currentSession?.guestCount || 2,
      startedAt: table.currentSession?.startedAt || "18:00",
      paidAt: new Date().toLocaleTimeString("vi-VN"),
      date: getTodayStr(),
      paymentMethod: method,
      totalAmount: total,
      batches: table.currentSession?.batches || [],
    };
    setCurrentBillData(billData);
    setShowPaymentModal(false);
    setShowBillModal(true);
    setCashReceived("");

    setTables((prev) =>
      prev.map((t) => {
        if (t.id === table.id) {
          return {
            ...t,
            status: "available",
            currentSession: null,
            activeReservationId: null,
          };
        }
        return t;
      }),
    );
  };

  const handleConfirmPayment = () => {
    const total = getSessionTotal(selectedTable.currentSession);
    const received = Number(String(cashReceived).replace(/\D/g, ""));

    if (paymentMethod === "cash" && received < total) {
      return;
    }

    handleCompletePayment(
      selectedTable,
      paymentMethod === "sepay" ? "SePay" : "Tiền mặt",
    );
  };

  const handleMarkItemServed = (tableId, batchId, itemId) => {
    setTables((prev) =>
      prev.map((table) => {
        if (table.id !== tableId || !table.currentSession) return table;

        return {
          ...table,
          currentSession: {
            ...table.currentSession,
            batches: table.currentSession.batches.map((batch) =>
              batch.id !== batchId
                ? batch
                : {
                    ...batch,
                    items: batch.items.map((item) =>
                      item.id !== itemId ? item : { ...item, status: "served" },
                    ),
                  },
            ),
          },
        };
      }),
    );

    setSelectedTable((current) => {
      if (!current || current.id !== tableId || !current.currentSession) {
        return current;
      }

      return {
        ...current,
        currentSession: {
          ...current.currentSession,
          batches: current.currentSession.batches.map((batch) =>
            batch.id !== batchId
              ? batch
              : {
                  ...batch,
                  items: batch.items.map((item) =>
                    item.id !== itemId ? item : { ...item, status: "served" },
                  ),
                },
          ),
        },
      };
    });
  };

  const reservationDateLabel =
    resDateFilter === "today"
      ? "Hôm Nay"
      : resDateFilter === "tomorrow"
        ? "Ngày Mai"
        : "Tất Cả";

  const sortedReservations = confirmedReservations.filter((r) => {
    if (resDateFilter === "today" && r.bookingDate !== getTodayStr())
      return false;
    if (resDateFilter === "tomorrow" && r.bookingDate !== getOffsetDate(1))
      return false;
    return true;
  });

  const getReservationSoonStatus = (res) => {
    if (!res?.bookingDate || !res?.bookingTime) return false;

    const bookingDateTime = new Date(
      `${res.bookingDate}T${res.bookingTime}:00`,
    );
    const now = new Date();
    const diffMinutes = (bookingDateTime - now) / 60000;

    return diffMinutes > 0 && diffMinutes <= 180;
  };

  const filteredTables = tables.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (
      searchTable &&
      !t.name.toLowerCase().includes(searchTable.toLowerCase())
    )
      return false;
    return true;
  });

  const availableCount = tables.filter((t) => t.status === "available").length;
  const occupiedCount = tables.filter((t) => t.status === "occupied").length;
  const reservedCount = tables.filter((t) => t.status === "reserved").length;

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
      title: "🟡 Khóa đặt trước",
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
        description="Theo dõi trạng thái bàn và quản lý phục vụ tại nhà hàng"
        handleAdd={() => setShowReservationModal(true)}
        buttonText="Đặt bàn online mới"
      />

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

        <div className="str-table-grid">
          {filteredTables.map((table) => {
            const isAvailable = table.status === "available";
            const isOccupied = table.status === "occupied";
            const isReserved = table.status === "reserved";

            const total = getSessionTotal(table.currentSession);
            const batchCount = table.currentSession?.batches?.length || 0;
            const pendingCustomerOrders = getPendingCustomerOrders(table);
            const pendingCustomerOrderCount = pendingCustomerOrders.length;
            const hasUncookedItems =
              table.currentSession?.batches?.some((batch) =>
                batch.items?.some((item) => item.status !== "served"),
              ) || pendingCustomerOrderCount > 0;
            const resInfo = reservations.find(
              (r) => r.id === table.activeReservationId,
            );
            const isBookingSoon = getReservationSoonStatus(resInfo);
            const isOpenTable = isAvailable || isReserved;

            return (
              <div
                key={table.id}
                className={`str-table-card ${isBookingSoon ? "reserved" : isOpenTable ? "available" : table.status}`}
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

                  <div className="str-table-body">
                    {(isOpenTable || isBookingSoon) && (
                      <>
                        <span
                          className={`str-table-badge ${isBookingSoon ? "str-badge-yellow" : "str-badge-green"}`}
                        >
                          {isBookingSoon ? (
                            <LockOutlined style={{ marginRight: "4px" }} />
                          ) : (
                            <UnlockOutlined style={{ marginRight: "4px" }} />
                          )}
                          {isBookingSoon ? "Khóa 3h" : "Bàn Trống"}
                        </span>
                        {resInfo && (
                          <div
                            style={{
                              fontSize: "11px",
                              marginTop: "6px",
                              fontWeight: "bold",
                              color: isBookingSoon ? "#92400e" : "#166534",
                            }}
                          >
                            Khách đã đặt bàn lúc {resInfo.bookingTime} ·{" "}
                            {resInfo.customerName} · {resInfo.phone}
                          </div>
                        )}
                      </>
                    )}

                    {isOccupied && (
                      <div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "11px",
                            fontWeight: "bold",
                          }}
                        >
                          <span>{batchCount} lần gọi</span>
                          <span>{table.currentSession?.startedAt}</span>
                        </div>
                        <div className="str-table-price">
                          {total === 0 ? "Khách đang gọi đồ" : formatVND(total)}
                        </div>
                        {hasUncookedItems && (
                          <div className="str-table-order-alert">
                            <FireOutlined /> {table.name}: món chưa nấu
                            {pendingCustomerOrderCount > 0 &&
                              ` (${pendingCustomerOrderCount} đơn mới)`}
                            {pendingCustomerOrders.length > 0 && (
                              <div className="str-table-order-sequence">
                                {pendingCustomerOrders.map((order) => (
                                  <span key={order.orderCode}>
                                    Lần gọi {order.orderNumber}:{" "}
                                    {order.orderCode}\
                                    {order.orderedAt &&
                                      ` · ${new Date(
                                        order.orderedAt,
                                      ).toLocaleTimeString("vi-VN", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}`}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {isReserved && resInfo && (
                      <div>
                        <span className="str-table-badge str-badge-yellow">
                          <LockOutlined style={{ marginRight: "4px" }} /> Khóa
                          3h ({resInfo.bookingTime})
                        </span>
                        <div
                          style={{
                            fontSize: "11px",
                            marginTop: "4px",
                            fontWeight: "bold",
                          }}
                        >
                          {resInfo.customerName}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="str-table-actions">
                  {(isOpenTable || isBookingSoon) && (
                    <button
                      onClick={(event) => {
                        event.stopPropagation();

                        if (isBookingSoon && resInfo) {
                          handleCheckinReservation(resInfo);
                          return;
                        }

                        handleSeatCustomer(table.id, table.capacity);
                      }}
                      className={`str-btn-card ${isBookingSoon ? "str-btn-yellow" : "str-btn-green"}`}
                    >
                      {isBookingSoon ? <CheckOutlined /> : <PlusOutlined />}
                      {isBookingSoon ? "Khách đã đến" : "Mở Bàn"}
                    </button>
                  )}

                  {isOccupied && (
                    <div className="str-table-occupied-actions">
                      <button
                        onClick={() => {
                          setSelectedTable(table);
                          setShowItemsModal(true);
                        }}
                        className="str-btn-card str-btn-outline"
                      >
                        <FileTextOutlined /> {batchCount} lần gọi
                      </button>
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

                  {isReserved && resInfo && (
                    <button
                      onClick={() => handleCheckinReservation(resInfo)}
                      className="str-btn-card str-btn-yellow"
                    >
                      Tiếp Nhận Bàn
                    </button>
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
                    {res.status === "locked_holding" ? (
                      <span className="str-table-badge str-badge-yellow">
                        <LockOutlined style={{ marginRight: "4px" }} /> Đang
                        khóa 3h
                      </span>
                    ) : (
                      <span className="str-table-badge str-badge-green">
                        <UnlockOutlined style={{ marginRight: "4px" }} /> Chưa
                        đến giờ khóa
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
                      <span>{batch.timestamp}</span>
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
        onClose={() => setShowOrderModal(false)}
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
                    table.status === "available" &&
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
                    <span>{batch.timestamp}</span>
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
                  onChange={() => setPaymentMethod("sepay")}
                />
                <QrcodeOutlined /> Thanh toán SePay
              </label>
              <label className="str-payment-option">
                <input
                  type="radio"
                  name="table-payment-method"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                />
                <DollarOutlined /> Thanh toán bằng tiền mặt
              </label>
            </div>

            {paymentMethod === "sepay" && (
              <div className="str-payment-qr">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`SePay|${selectedTable.name}|${getSessionTotal(selectedTable.currentSession)}`)}`}
                  alt={`QR SePay ${selectedTable.name}`}
                />
                <span>Quét mã QR SePay để thanh toán</span>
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
                  paymentMethod === "cash" &&
                  Number(String(cashReceived).replace(/\D/g, "")) <
                    getSessionTotal(selectedTable.currentSession)
                }
                className="str-btn-card str-btn-green"
                style={{ padding: "10px" }}
              >
                <CheckOutlined style={{ marginRight: "6px" }} /> Xác nhận thanh
                toán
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
                <span>Khách: {currentBillData.guestCount} người</span>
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

      {/* MODAL ĐẶT BÀN MỚI */}
      {showReservationModal && (
        <div className="str-modal-overlay">
          <div className="str-modal-card">
            <div className="str-modal-header">
              <h3 className="str-modal-title">Đặt Bàn Online Mới</h3>
              <button
                onClick={() => setShowReservationModal(false)}
                className="str-btn-close"
              >
                <CloseOutlined />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                const newRes = {
                  id: `res-${Date.now()}`,
                  tableId: form.tableId.value,
                  tableName:
                    tables.find((t) => t.id === form.tableId.value)?.name ||
                    "Bàn",
                  customerName: form.customerName.value,
                  phone: form.phone.value,
                  guestCount: Number(form.guestCount.value),
                  bookingDate: form.bookingDate.value,
                  bookingTime: form.bookingTime.value,
                  note: form.note.value,
                  status: "upcoming_waiting",
                };
                setReservations((prev) => [newRes, ...prev]);
                setShowReservationModal(false);
              }}
            >
              <div className="str-form-group">
                <label className="str-form-label">Chọn bàn:</label>
                <select name="tableId" className="str-form-select">
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.capacity} chỗ)
                    </option>
                  ))}
                </select>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                }}
              >
                <div className="str-form-group">
                  <label className="str-form-label">Tên khách:</label>
                  <input
                    name="customerName"
                    required
                    className="str-form-input"
                    placeholder="Tên khách hàng"
                  />
                </div>
                <div className="str-form-group">
                  <label className="str-form-label">Số điện thoại:</label>
                  <input
                    name="phone"
                    required
                    className="str-form-input"
                    placeholder="09xx..."
                  />
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "8px",
                }}
              >
                <div className="str-form-group">
                  <label className="str-form-label">Ngày:</label>
                  <select name="bookingDate" className="str-form-select">
                    <option value={getTodayStr()}>Hôm nay</option>
                    <option value={getOffsetDate(1)}>Ngày mai</option>
                  </select>
                </div>
                <div className="str-form-group">
                  <label className="str-form-label">Giờ:</label>
                  <input
                    type="time"
                    name="bookingTime"
                    defaultValue="19:00"
                    className="str-form-input"
                  />
                </div>
                <div className="str-form-group">
                  <label className="str-form-label">Số khách:</label>
                  <input
                    type="number"
                    name="guestCount"
                    defaultValue="4"
                    min="1"
                    className="str-form-input"
                  />
                </div>
              </div>
              <div className="str-form-group">
                <label className="str-form-label">Ghi chú:</label>
                <textarea
                  name="note"
                  rows={2}
                  className="str-form-textarea"
                  placeholder="Yêu cầu..."
                />
              </div>
              <button
                type="submit"
                className="str-btn-primary"
                style={{
                  width: "100%",
                  padding: "10px",
                  justifyContent: "center",
                }}
              >
                Xác Nhận Đặt Bàn
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
