import ConsoleDateFilter from "../../components/common/ConsoleDateFilter";
import { useState, useEffect, useCallback } from "react";
import { message, Select } from "antd";
import UserHeader from "../../components/user/UserHeader";
import AppPagination from "../../components/common/AppPagination";
import OrderTable from "../../components/admin/OrderTable";
import OrderDetailModal from "../../components/modal/staff/OrderDetailModal";
import adminOrderService from "../../services/admin/adminOrderService";
import orderStaffService from "../../services/staff/orderStaffService";
import dayjs from "dayjs";
import { getOrderType } from "../../utils/orderUtils";

const pageSize = 5;

const AdminOrder = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState();
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [minDate, setMinDate] = useState(() => dayjs().startOf("day"));
  const [maxDate, setMaxDate] = useState(() => dayjs().startOf("day"));

  // ================= LIST =================
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const params = { page: 0, size: 100 };

      if (search.trim()) params.orderCode = search.trim();
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;
      if (minDate) params.minDate = dayjs(minDate).format("YYYY-MM-DD");
      if (maxDate) params.maxDate = dayjs(maxDate).format("YYYY-MM-DD");

      const res = await adminOrderService.getAllOrder(params);
      const data = res.data?.data || {};
      const allOrders = [...(data.content || [])];

      for (
        let currentPage = 1;
        currentPage < (data.totalPages || 1);
        currentPage++
      ) {
        const pageRes = await adminOrderService.getAllOrder({
          ...params,
          page: currentPage,
        });
        allOrders.push(...(pageRes.data?.data?.content || []));
      }

      setItems(
        allOrders.map((item) => ({
          id: item.orderId,
          orderCode: item.orderCode,
          customerName: item.customerName,
          totalPrice: item.totalPrice,
          paymentMethod: item.paymentMethod,
          paymentStatus: item.paymentStatus,
          status: item.status,
          type: getOrderType(item.orderCode),
        })),
      );
    } catch {
      message.error("Không tải được danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, minDate, maxDate]);

  const filteredItems = paymentMethod
    ? items.filter((item) => item.paymentMethod === paymentMethod)
    : items;
  const visibleItems = filteredItems.slice(
    page * pageSize,
    (page + 1) * pageSize,
  );

  // ================= DETAIL =================
  const fetchOrderDetail = async (id) => {
    try {
      const res = await orderStaffService.getOrderDetail(id);
      const data = res.data;

      setEditingRecord({
        id: data.orderId,
        orderCode: data.orderCode,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        totalPrice: data.totalPrice,
        discount: data.discount,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        status: data.status,
        createdAt: data.createdAt,
        address: data.address,
        note: data.note,
        items: data.items,
        tableNumber: data.tableNumber,

        // 🔥 SAME LOGIC AS LIST
        type: getOrderType(data.orderCode),
      });

      setModalOpen(true);
    } catch {
      message.error("Không load được chi tiết đơn hàng");
    }
  };

  // ================= EFFECT =================
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <>
      <UserHeader
        title="Lịch sử các đơn hàng"
        description="Xem các đơn hàng tại nhà hàng"
      />

      {/* FILTER */}
      <ConsoleDateFilter
        className="admin-order-payment-filter"
        search={search}
        onSearch={(value) => {
          setPage(0);
          setSearch(value);
        }}
        placeholder="Tìm mã đơn..."
        minDate={minDate}
        maxDate={maxDate}
        onMinDate={(value) => {
          setPage(0);
          setMinDate(value);
        }}
        onMaxDate={(value) => {
          setPage(0);
          setMaxDate(value);
        }}
      >
        <Select
          aria-label="Lọc theo phương thức thanh toán"
          placeholder="Tất cả phương thức thanh toán"
          allowClear
          value={paymentMethod}
          options={[
            { value: "CASH", label: "Tiền mặt tại bàn" },
            { value: "COD", label: "Tiền mặt (COD)" },
            { value: "ONLINE", label: "Thanh toán Online" },
          ]}
          onChange={(value) => {
            setPage(0);
            setPaymentMethod(value);
          }}
        />
      </ConsoleDateFilter>

      {/* TABLE */}
      <div className="admin-table-wrapper">
        <OrderTable
          data={visibleItems}
          loading={loading}
          onView={(record) => fetchOrderDetail(record.id)}
        />
      </div>

      {/* PAGINATION */}
      <AppPagination
        page={page}
        size={pageSize}
        total={filteredItems.length}
        onChange={setPage}
      />

      {/* DETAIL MODAL */}
      <OrderDetailModal
        open={modalOpen}
        record={editingRecord}
        type={editingRecord?.type || "online"}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
      />
    </>
  );
};

export default AdminOrder;
