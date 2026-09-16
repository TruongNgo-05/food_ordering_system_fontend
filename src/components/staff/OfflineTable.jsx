import BaseTable from "../common/BaseTable";

const getStatusText = (status) =>
  ({
    CONFIRMED: "Đã nhận",
    PREPARING: "Đang chuẩn bị",
    COMPLETED: "Đã xong",
  })[status] || status;

const formatPrice = (value) => `${Number(value || 0).toLocaleString("vi-VN")}đ`;

const formatOrderTime = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  });
};

const OfflineTable = ({ data, loading }) => {
  const columns = [
    {
      title: "Mã đơn",
      dataIndex: "orderCode",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Bàn",
      dataIndex: "tableNumber",
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      render: (value) => formatOrderTime(value),
    },
    {
      title: "Số tiền",
      dataIndex: "totalPrice",
      render: (value) => formatPrice(value),
    },
    {
      title: "Trạng thái làm",
      dataIndex: "status",
      render: (status) => <span>{getStatusText(status)}</span>,
    },
  ];

  return <BaseTable columns={columns} data={data} loading={loading} />;
};

export default OfflineTable;
