import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import {
  BankOutlined,
  BoxPlotOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { T, fmt, STATUS_CFG } from "../../constants/customerTheme";
import { EmptyState, StatusBadge } from "../../components/customer/SharedUI";
import UserHeader from "../../components/user/UserHeader";
import FoodImage from "../../components/common/FoodImage";
import AppPagination from "../../components/common/AppPagination";
import { confirmLoginWithModal } from "../../utils/authGuards";
import { useAuth } from "../../hooks/useAuth";
import CustomerSearch from "../../components/common/CustomerSearch";
import CustomerLoadingModal from "../../components/common/CustomerLoadingModal";
import orderService from "../../services/customer/orderService";

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("vi-VN");
};

// BACKEND STATUS -> FRONTEND STATUS

// Giữ "processing" để tái sử dụng STATUS_CFG / CSS hiện tại.
// PROCESSING không còn tồn tại ở backend.
const STATUS_MAP = {
  PENDING: "pending",

  // Backend: CONFIRMED
  // Frontend dùng key "processing" để giữ UI hiện tại
  CONFIRMED: "processing",

  PREPARING: "preparing",

  DELIVERING: "delivering",

  DELIVERY_FAILED: "delivery_failed",

  COMPLETED: "completed",

  CANCELED: "cancelled",
  CANCELLED: "cancelled",
};

// FRONTEND FILTER -> BACKEND STATUS

const BACKEND_STATUS = {
  pending: "PENDING",
  processing: "CONFIRMED",
  preparing: "PREPARING",
  delivering: "DELIVERING",
  delivery_failed: "DELIVERY_FAILED",
  completed: "COMPLETED",
  cancelled: "CANCELED",
};

let cachedOrdersView = null;

const Orders = () => {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { isLoggedIn } = useAuth();

  const [restoredView] = useState(() =>
    navigationType === "POP" ? cachedOrdersView : null,
  );
  const [orders, setOrders] = useState(restoredView?.orders ?? []);
  const [hasLoadedOrders, setHasLoadedOrders] = useState(
    restoredView?.hasLoadedOrders ?? false,
  );
  const [loading, setLoading] = useState(false);
  const ordersRequestId = useRef(0);
  const loadingStartedAt = useRef(0);
  const loadingTimer = useRef(null);

  const [searchCode, setSearchCode] = useState(restoredView?.searchCode ?? "");
  const [filterStatus, setFilterStatus] = useState(
    restoredView?.filterStatus ?? "all",
  );

  const [page, setPage] = useState(restoredView?.page ?? 0);
  const [size] = useState(5);
  const [total, setTotal] = useState(restoredView?.total ?? 0);

  const [minDate, setMinDate] = useState(restoredView?.minDate ?? "");
  const [maxDate, setMaxDate] = useState(restoredView?.maxDate ?? "");
  const skipInitialFetch = useRef(Boolean(restoredView));
  const restoredScrollY = useRef(restoredView?.scrollY ?? null);
  const viewRef = useRef(null);

  // LOGIN CHECK

  useEffect(() => {
    if (!isLoggedIn) {
      confirmLoginWithModal(navigate, () => navigate("/home"));
    }
  }, [isLoggedIn, navigate]);

  // FETCH ORDERS

  useEffect(
    () => () => {
      ordersRequestId.current += 1;
      window.clearTimeout(loadingTimer.current);
    },
    [],
  );

  viewRef.current = {
    orders,
    hasLoadedOrders,
    searchCode,
    filterStatus,
    page,
    total,
    minDate,
    maxDate,
  };

  useEffect(() => {
    cachedOrdersView = null;
    return () => {
      cachedOrdersView = viewRef.current.hasLoadedOrders
        ? {
            ...viewRef.current,
            scrollY: window.scrollY,
          }
        : null;
    };
  }, []);

  useLayoutEffect(() => {
    if (restoredScrollY.current !== null) {
      window.scrollTo(0, restoredScrollY.current);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    const requestId = ++ordersRequestId.current;
    window.clearTimeout(loadingTimer.current);
    loadingStartedAt.current = Date.now();
    try {
      setLoading(true);

      const params = {
        page,
        size,
      };

      // Search mã đơn

      const keyword = searchCode.trim();

      if (keyword) {
        params.orderCode = keyword;
      }

      // Filter status

      if (filterStatus !== "all") {
        params.status = BACKEND_STATUS[filterStatus];
      }

      // Filter date

      if (minDate) {
        params.minDate = minDate;
      }

      if (maxDate) {
        params.maxDate = maxDate;
      }

      const res = await orderService.myOrders(params);

      const data = res.data?.data;

      if (!data) {
        if (requestId === ordersRequestId.current) {
          setOrders([]);
          setTotal(0);
          setHasLoadedOrders(true);
        }
        return;
      }

      const mapped = (data.content || []).map((order) => ({
        id: order.orderId,

        orderCode: order.orderCode,

        status: STATUS_MAP[order.status] || "pending",

        total: order.totalPrice,

        created_at: formatDate(order.createdAt),

        payment_method:
          order.payment?.paymentMethodType === "ONLINE"
            ? "ONLINE"
            : order.payment?.paymentMethodType === "AT_TABLE"
              ? "AT_TABLE"
              : "COD",

        payment_status:
          order.payment?.paymentStatus === "PAID" ? "paid" : "pending",

        items: (order.items || []).map((item) => ({
          id: item.foodId,
          name: item.foodName,
          image: item.image,
          price: item.price,
          qty: item.quantity,
        })),
      }));

      if (requestId === ordersRequestId.current) {
        setOrders(mapped);
        setPage(data.number ?? 0);
        setTotal(data.totalElements ?? 0);
        setHasLoadedOrders(true);
      }
    } catch (err) {
      if (requestId === ordersRequestId.current) {
        console.error("Load orders error:", err);
      }
    } finally {
      if (requestId === ordersRequestId.current) {
        const remaining = Math.max(
          0,
          1000 - (Date.now() - loadingStartedAt.current),
        );
        loadingTimer.current = window.setTimeout(() => {
          if (requestId === ordersRequestId.current) {
            setLoading(false);
          }
        }, remaining);
      }
    }
  }, [filterStatus, maxDate, minDate, page, searchCode, size]);
  useEffect(() => {
    if (!isLoggedIn) return;
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (minDate && maxDate && minDate > maxDate) {
        return;
      }

      fetchOrders();
    }, 300);

    return () => clearTimeout(timer);
  }, [
    page,
    searchCode,
    filterStatus,
    minDate,
    maxDate,
    isLoggedIn,
    fetchOrders,
  ]);

  // VIEW DETAIL

  const handleViewDetail = (order) => {
    navigate(`/orders/${order.id}`, { state: { fromOrders: true } });
  };

  // FILTER

  const filters = useMemo(() => {
    const steps = [
      "all",
      "pending",
      "processing",
      "preparing",
      "delivering",
      "delivery_failed",
      "completed",
      "cancelled",
    ];

    return steps.map((key) => {
      // Tất cả

      if (key === "all") {
        return {
          key: "all",
          label: "Tất cả",
          icon: <UnorderedListOutlined />,
        };
      }

      // Preparing

      if (key === "preparing") {
        return {
          key,
          label: "Đang chuẩn bị",
          icon: <ClockCircleOutlined />,
        };
      }

      // Các status còn lại

      return {
        key,
        label: STATUS_CFG[key]?.label || key,
        icon: STATUS_CFG[key]?.icon || <UnorderedListOutlined />,
      };
    });
  }, []);

  return (
    <div className="customer-orders-page" style={{ background: T.bg }}>
      <div className="customer-orders-container">
        <UserHeader title="Đơn hàng của tôi" description={`${total} đơn`} />

        <CustomerLoadingModal
          open={loading}
          title="Đang tải đơn hàng"
          description="Đang cập nhật danh sách đơn của bạn..."
        />

        {/* SEARCH */}
        <CustomerSearch
          placeholder="Tìm mã đơn..."
          keyword={searchCode}
          onKeywordChange={(value) => {
            setPage(0);
            setSearchCode(value);
          }}
          showDate
          minDate={minDate}
          maxDate={maxDate}
          onMinDateChange={(value) => {
            setPage(0);
            setMinDate(value);
          }}
          onMaxDateChange={(value) => {
            setPage(0);
            setMaxDate(value);
          }}
        />

        {/* STATUS FILTER */}
        <div className="ord-filter-bar">
          {filters.map((filter) => {
            const active = filterStatus === filter.key;

            return (
              <button
                key={filter.key}
                onClick={() => {
                  setPage(0);
                  setFilterStatus(filter.key);
                }}
                className="ord-filter-btn"
                aria-pressed={active}
                style={{
                  borderColor: active ? T.primary : T.border,

                  background: active ? T.primaryLight : "transparent",

                  color: active ? T.primary : T.text,
                }}
              >
                <span>{filter.icon}</span>

                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>

        {/* CONTENT */}
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: T.sub,
            }}
          >
            Đang tải đơn hàng...
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<BoxPlotOutlined />}
            title="Chưa có đơn hàng"
            desc="Hãy đặt món để xem lịch sử đơn hàng."
            btnLabel="Xem thực đơn"
            onBtn={() => navigate("/home")}
          />
        ) : (
          <div className="ord-list">
            {orders.map((order) => {
              const first = order.items?.[0];

              const itemCount =
                order.items?.reduce((sum, item) => sum + (item.qty || 0), 0) ??
                0;

              return (
                <div
                  key={order.id}
                  className="ord-card"
                  onClick={() => handleViewDetail(order)}
                  style={{
                    background: T.card,
                    borderColor: T.border,
                  }}
                >
                  {/* LEFT */}
                  <div className="ord-card-left">
                    <div
                      className="ord-card-thumb"
                      style={{
                        background: T.primaryLight,
                      }}
                    >
                      <FoodImage
                        src={first?.image || "🍽️"}
                        size={38}
                        radius={12}
                        textSize={22}
                      />
                    </div>

                    <div className="ord-card-info">
                      <p
                        className="ord-card-title"
                        style={{
                          color: T.text,
                        }}
                      >
                        <span
                          className="ord-card-code"
                          title={`#${order.orderCode}`}
                        >
                          #{order.orderCode}
                        </span>
                        <span className="ord-card-total">
                          {fmt(order.total ?? 0)}
                        </span>
                      </p>

                      <p
                        className="ord-card-meta"
                        style={{
                          color: T.sub,
                        }}
                      >
                        <ClockCircleOutlined
                          style={{
                            marginRight: 6,
                          }}
                        />
                        {order.created_at} · {itemCount} món
                      </p>
                    </div>
                  </div>

                  {/* RIGHT */}
                  <div className="ord-card-right">
                    <StatusBadge status={order.status} />

                    <p
                      className="ord-card-payment"
                      style={{
                        color: T.sub,
                      }}
                    >
                      {order.payment_method === "ONLINE" ? (
                        <BankOutlined
                          style={{
                            marginRight: 6,
                          }}
                        />
                      ) : (
                        <DollarOutlined
                          style={{
                            marginRight: 6,
                          }}
                        />
                      )}

                      {order.payment_method === "ONLINE"
                        ? "Thanh toán online"
                        : order.payment_method === "AT_TABLE"
                          ? "Thanh toán tại bàn"
                          : "Thanh toán tiền mặt"}
                    </p>

                    <button
                      className="ord-card-reorder-btn"
                      onClick={(e) => {
                        e.stopPropagation();

                        handleViewDetail(order);
                      }}
                    >
                      Xem chi tiết
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <AppPagination
          page={page}
          size={size}
          total={total}
          onChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
};

export default Orders;
