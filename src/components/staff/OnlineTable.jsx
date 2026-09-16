import React from "react";
import TableActions from "../common/TableActions";
import BaseTable from "../common/BaseTable";

const formatPrice = (value) => `${Number(value || 0).toLocaleString("vi-VN")}đ`;

const getStatusText = (status) => {
  const map = {
    PENDING: "Chờ xử lý",
    CONFIRMED: "Đã xác nhận",
    PREPARING: "Đang chuẩn bị",
    DELIVERING: "Đang giao",
    DELIVERY_FAILED: "Giao hàng thất bại",
    COMPLETED: "Hoàn thành",
    CANCELED: "Đã hủy",
  };

  return map[status] || status;
};

// ========================================
// PAYMENT STATUS TEXT
// ========================================
const getPaymentStatusText = (status) => {
  const map = {
    PENDING: "Chưa thanh toán",
    PAID: "Đã thanh toán",
    FAILED: "Thanh toán thất bại",
  };

  return map[status] || status;
};

// ========================================
// PAYMENT STATUS COLOR
// ========================================
const getPaymentStatusStyle = (status) => {
  const styles = {
    PAID: {
      color: "#389e0d",
      backgroundColor: "#f6ffed",
      border: "1px solid #b7eb8f",
    },

    PENDING: {
      color: "#d48806",
      backgroundColor: "#fffbe6",
      border: "1px solid #ffe58f",
    },

    FAILED: {
      color: "#cf1322",
      backgroundColor: "#fff1f0",
      border: "1px solid #ffa39e",
    },
  };

  return {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 500,
    whiteSpace: "nowrap",
    ...styles[status],
  };
};

const OnlineTable = ({ data, loading, onEdit, onView }) => {
  const columns = [
    // ========================================
    // MÃ ĐƠN
    // ========================================
    {
      title: "Mã đơn",
      dataIndex: "orderCode",
      render: (text) => <strong>{text}</strong>,
    },

    // ========================================
    // KHÁCH HÀNG
    // ========================================
    {
      title: "Khách hàng",
      dataIndex: "customerName",
    },

    // ========================================
    // SỐ ĐIỆN THOẠI
    // ========================================
    {
      title: "Số điện thoại",
      dataIndex: "customerPhone",
    },

    // ========================================
    // PHƯƠNG THỨC THANH TOÁN
    // ========================================
    {
      title: "Phương thức thanh toán",
      dataIndex: "paymentMethod",
      render: (value) => {
        const map = {
          COD: "Tiền mặt (COD)",
          ONLINE: "Online",
          AT_TABLE: "Tại bàn",
        };

        return map[value] || value;
      },
    },

    // ========================================
    // TRẠNG THÁI THANH TOÁN
    // ========================================
    {
      title: "Trạng thái thanh toán",
      dataIndex: "paymentStatus",
      render: (status) => (
        <span style={getPaymentStatusStyle(status)}>
          {getPaymentStatusText(status)}
        </span>
      ),
    },

    // ========================================
    // TRẠNG THÁI ĐƠN
    // ========================================
    {
      title: "Trạng thái đơn",
      dataIndex: "status",
      render: (status) => <span>{getStatusText(status)}</span>,
    },

    // ========================================
    // TỔNG TIỀN
    // ========================================
    {
      title: "Tổng tiền",
      dataIndex: "totalPrice",
      render: (value) => formatPrice(value),
    },

    // ========================================
    // THAO TÁC
    // ========================================
    {
      title: "Thao tác",
      align: "center",
      render: (_, record) => (
        <TableActions
          record={record}
          onView={onView}
          onEdit={onEdit}
          showDelete={false}
        />
      ),
    },
  ];

  return <BaseTable columns={columns} data={data} loading={loading} />;
};

export default OnlineTable;
