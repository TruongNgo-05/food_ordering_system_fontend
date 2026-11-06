import OrderRefund from "../../components/customer/OrderRefund";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  BankOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  ReloadOutlined,
  TagsOutlined,
} from "@ant-design/icons";

import UserHeader from "../../components/user/UserHeader";
import FoodImage from "../../components/common/FoodImage";
import OrderProgress from "../../components/customer/OrderProgress";
import { StatusBadge } from "../../components/customer/SharedUI";

import { T, fmt } from "../../constants/customerTheme";

import orderService from "../../services/customer/orderService";
import { useCustomerData } from "../../context/CustomerDataContext";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { loadCart } = useCustomerData();

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  // ======================================================
  // BACKEND STATUS -> FRONTEND STATUS
  // ======================================================
  const mapStatus = (status) => {
    switch (status) {
      case "PENDING":
        return "pending";

      // Backend mới:
      // PENDING -> CONFIRMED
      //
      // Frontend giữ key "processing"
      // để tái sử dụng StatusBadge hiện tại.
      case "CONFIRMED":
        return "processing";

      case "PREPARING":
        return "preparing";

      case "DELIVERING":
        return "delivering";

      case "DELIVERY_FAILED":
        return "delivery_failed";

      case "COMPLETED":
        return "completed";

      case "CANCELED":
      case "CANCELLED":
        return "cancelled";

      default:
        return "pending";
    }
  };

  // ======================================================
  // FORMAT DATE
  // ======================================================
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("vi-VN");
  };

  // ======================================================
  // LOAD DETAIL
  // ======================================================
  const fetchDetail = async () => {
    try {
      setLoading(true);

      const res = await orderService.myOrderDetail(id);

      const data = res.data?.data;

      const order = data?.order;

      if (!order) {
        setDetail(null);
        return;
      }

      setDetail({
        id: order.orderId,

        orderCode: order.orderCode,

        status: mapStatus(order.status),

        total: order.totalPrice,

        subtotal: data.priceBefore ?? order.totalPrice,

        discount: data.voucherOrder?.discount ?? 0,

        voucher: data.voucherOrder?.voucherCode ?? null,

        address: data.address || "",

        note: data.note || "",

        customerName: order.customerName,

        customerPhone: order.customerPhone,

        created_at: formatDate(order.createdAt),

        payment_method: order.payment?.paymentMethodType || "COD",

        payment_status:
          order.payment?.paymentStatus === "PAID" ? "paid" : "pending",

        items: (order.items || []).map((item) => ({
          id: item.foodId,
          name: item.foodName,
          image: item.image,
          price: item.price,
          qty: item.quantity,
        })),
      });
    } catch (error) {
      console.error("Load order detail error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // FETCH
  // ======================================================
  useEffect(() => {
    fetchDetail();
  }, [id]);

  // ======================================================
  // REORDER
  // ======================================================
  const handleReorder = async () => {
    try {
      await orderService.reorderOrder(detail.id);

      await loadCart();

      navigate("/carts");
    } catch (error) {
      console.error(error);

      alert("Không thể đặt lại đơn");
    }
  };

  // ======================================================
  // LOADING
  // ======================================================
  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Đang tải chi tiết đơn hàng...
      </div>
    );
  }

  // ======================================================
  // NOT FOUND
  // ======================================================
  if (!detail) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Không tìm thấy đơn hàng
      </div>
    );
  }

  return (
    <div
      className="customer-orders-page"
      style={{
        background: T.bg,
      }}
    >
      <div className="customer-orders-container">
        <UserHeader
          title="Chi tiết đơn hàng"
          description={`Mã đơn ${detail.orderCode}`}
        />

        {/* BACK */}
        <button
          onClick={() => navigate("/orders")}
          className="ord-back-btn"
          style={{
            color: T.sub,
          }}
        >
          ← Quay lại
        </button>

        {/* ==================================================
            HEADER
        ================================================== */}
        <div
          className="ord-detail-card"
          style={{
            background: T.card,
            borderColor: T.border,
          }}
        >
          <div className="ord-detail-card-top">
            <div>
              <p
                className="ord-detail-id-label"
                style={{
                  color: T.sub,
                }}
              >
                Mã đơn
              </p>

              <p
                className="ord-detail-id-value"
                style={{
                  color: T.text,
                }}
              >
                #{detail.orderCode}
              </p>

              <p
                className="ord-detail-created"
                style={{
                  color: T.sub,
                }}
              >
                <ClockCircleOutlined
                  style={{
                    marginRight: 6,
                  }}
                />

                {detail.created_at}
              </p>
            </div>

            <div className="ord-detail-right">
              <StatusBadge status={detail.status} />

              <p
                className="ord-detail-payment"
                style={{
                  color: T.sub,
                }}
              >
                {detail.payment_method === "ONLINE" ? (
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

                {detail.payment_method === "ONLINE"
                  ? "Online"
                  : detail.payment_method === "AT_TABLE"
                    ? "Tại bàn"
                    : "COD"}

                {" • "}

                {detail.payment_status === "paid"
                  ? "Đã thanh toán"
                  : "Chưa thanh toán"}
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================
            CONTENT
        ================================================== */}
        {detail.payment_method === "ONLINE" && detail.payment_status === "paid" &&
          ["cancelled", "delivery_failed"].includes(detail.status) && <OrderRefund key={detail.id} orderId={detail.id} />}
        <OrderProgress status={detail.status} />
        <div className="ord-detail-grid">
          {/* ==================================================
              ITEMS
          ================================================== */}
          <div
            className="ord-items-card"
            style={{
              background: T.card,
              borderColor: T.border,
            }}
          >
            <div
              className="ord-items-card-header"
              style={{
                borderBottomColor: T.border,
              }}
            >
              <p
                style={{
                  color: T.text,
                }}
              >
                <FileTextOutlined
                  style={{
                    marginRight: 8,
                  }}
                />
                Món trong đơn
              </p>
            </div>

            {detail.items.map((item, index) => (
              <div
                key={index}
                className="ord-item-row"
                style={{
                  borderBottomColor:
                    index < detail.items.length - 1 ? T.border : "transparent",
                }}
              >
                <div
                  className="ord-item-thumb"
                  style={{
                    background: T.primaryLight,
                  }}
                >
                  <FoodImage
                    src={item.image}
                    size={34}
                    radius={10}
                    textSize={20}
                  />
                </div>

                <div className="ord-item-info">
                  <p
                    className="ord-item-name"
                    style={{
                      color: T.text,
                    }}
                  >
                    {item.name}
                  </p>

                  <p
                    className="ord-item-sub"
                    style={{
                      color: T.sub,
                    }}
                  >
                    {fmt(item.price)} · x{item.qty}
                  </p>
                </div>

                <p
                  className="ord-item-total"
                  style={{
                    color: T.text,
                  }}
                >
                  {fmt(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>

          {/* ==================================================
              SIDEBAR
          ================================================== */}
          <div className="ord-sidebar">
            {/* ADDRESS */}
            <div
              className="ord-sidebar-card"
              style={{
                background: T.card,
                borderColor: T.border,
              }}
            >
              <p
                className="ord-sidebar-card-title"
                style={{
                  color: T.text,
                }}
              >
                <EnvironmentOutlined
                  style={{
                    marginRight: 8,
                  }}
                />
                Giao đến
              </p>

              <p
                className="ord-address-text"
                style={{
                  color: T.sub,
                }}
              >
                {detail.address || "—"}
              </p>
            </div>

            {/* SUMMARY */}
            <div
              className="ord-sidebar-card"
              style={{
                background: T.card,
                borderColor: T.border,
              }}
            >
              <p
                className="ord-sidebar-card-title"
                style={{
                  color: T.text,
                }}
              >
                <FileTextOutlined
                  style={{
                    marginRight: 8,
                  }}
                />
                Tóm tắt
              </p>

              <div className="ord-summary-row">
                <span
                  style={{
                    color: T.sub,
                  }}
                >
                  Tạm tính
                </span>

                <span
                  style={{
                    color: T.text,
                  }}
                >
                  {fmt(detail.subtotal ?? 0)}
                </span>
              </div>

              {detail.discount > 0 && (
                <div className="ord-summary-row">
                  <span
                    style={{
                      color: T.sub,
                    }}
                  >
                    Giảm giá
                  </span>

                  <span
                    style={{
                      color: T.green,
                      fontWeight: 700,
                    }}
                  >
                    -{fmt(detail.discount)}
                  </span>
                </div>
              )}

              <div
                className="ord-summary-total"
                style={{
                  borderTopColor: T.border,
                }}
              >
                <span>Tổng</span>

                <span
                  style={{
                    color: T.primary,
                  }}
                >
                  {fmt(detail.total ?? 0)}
                </span>
              </div>
            </div>

            {/* VOUCHER */}
            {detail.voucher && (
              <div
                className="ord-voucher-badge"
                style={{
                  background: T.primaryLight,
                  borderColor: `${T.primary}66`,
                }}
              >
                <p
                  style={{
                    color: T.primary,
                  }}
                >
                  <TagsOutlined
                    style={{
                      marginRight: 6,
                    }}
                  />
                  Voucher: {detail.voucher}
                </p>
              </div>
            )}

            {/* NOTE */}
            <div
              className="ord-sidebar-card"
              style={{
                background: T.card,
                borderColor: T.border,
              }}
            >
              <p
                className="ord-sidebar-card-title"
                style={{
                  color: T.text,
                }}
              >
                Ghi chú
              </p>

              <p
                className="ord-address-text"
                style={{
                  color: T.sub,
                }}
              >
                {detail.note || "Không có ghi chú"}
              </p>
            </div>

            {/* REORDER */}
            <button
              onClick={handleReorder}
              className="ord-reorder-btn"
              style={{
                background: T.primary,
              }}
            >
              <ReloadOutlined
                style={{
                  marginRight: 6,
                }}
              />
              Đặt lại đơn này
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
