import React, { useState, useEffect, useCallback } from "react";
import { Input, Select, message, DatePicker } from "antd";
import UserHeader from "../../components/user/UserHeader";
import AppPagination from "../../components/common/AppPagination";
import OnlineTable from "../../components/staff/OnlineTable";
import OrderDetailModal from "../../components/modal/staff/OrderDetailModal";
import OnlineOrderEditModal from "../../components/modal/staff/OnlineOrderEditModal";
import orderStaffService from "../../services/staff/orderStaffService";
import dayjs from "dayjs";

const pageSize = 5;

const statusOptions = [
  { label: "Xác nhận", value: "CONFIRMED" },
  { label: "Đang chuẩn bị", value: "PREPARING" },
  { label: "Đang giao", value: "DELIVERING" },
  { label: "Giao hàng thất bại", value: "DELIVERY_FAILED" },
  { label: "Hoàn thành", value: "COMPLETED" },
  { label: "Hủy đơn", value: "CANCELED" },
];

const StaffOnlineOrders = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editingRecord, setEditingRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [newStatus, setNewStatus] = useState("");

  const [minDate, setMinDate] = useState(null);
  const [maxDate, setMaxDate] = useState(null);

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        size: pageSize,
      };

      if (search.trim()) {
        params.orderCode = search.trim();
      }

      if (statusFilter && statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (minDate) {
        params.minDate = dayjs(minDate).format("YYYY-MM-DD");
      }

      if (maxDate) {
        params.maxDate = dayjs(maxDate).format("YYYY-MM-DD");
      }

      const res = await orderStaffService.getAllOrderOnline(params);

      const data = res.data || {};

      setItems(
        (data.content || []).map((item) => ({
          id: item.orderId,
          orderCode: item.orderCode,
          customerName: item.customerName,
          customerPhone: item.customerPhone,
          totalPrice: item.totalPrice,
          discount: item.discount,

          // Thanh toán
          paymentMethod: item.paymentMethod,
          paymentStatus: item.paymentStatus,

          // Trạng thái đơn
          status: item.status,

          createdAt: item.createdAt,
        })),
      );

      setTotal(data.totalElements || 0);
    } catch (e) {
      message.error("Không tải được danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, minDate, maxDate]);

  // =========================================================
  // LOAD DETAIL
  // =========================================================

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
      });

      setModalOpen(true);
      setEditMode(false);
    } catch (e) {
      message.error("Không load được chi tiết đơn hàng");
    }
  };

  // =========================================================
  // UPDATE STATUS
  // =========================================================

  const updateOrderStatus = async (id, newStatus) => {
    try {
      // Backend xử lý:
      //
      // COMPLETED
      //      ↓
      // PaymentStatus.PAID
      //
      await orderStaffService.updateOrderStatus(id, newStatus);

      message.success("Cập nhật trạng thái thành công");

      // =====================================================
      // LOAD LẠI DANH SÁCH
      // Lấy paymentStatus thực tế từ DB
      // =====================================================

      await fetchOrders();

      // =====================================================
      // LOAD LẠI CHI TIẾT
      // Nếu muốn modal/detail có paymentStatus mới
      // =====================================================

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
      });
    } catch (e) {
      message.error(e?.response?.data?.message || "Cập nhật thất bại");

      throw e;
    }
  };

  // =========================================================
  // INITIAL LOAD + FILTER
  // =========================================================

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <>
      <UserHeader
        title="Quản lý đơn hàng online"
        description="Theo dõi và xử lý các đơn giao hàng"
      />

      {/* =====================================================
          FILTER
      ===================================================== */}

      <div className="filter-bar">
        <div
          style={{
            flex: 1,
            minWidth: 220,
          }}
        >
          <Input
            placeholder="Tìm mã đơn ..."
            allowClear
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
          />
        </div>

        <DatePicker
          placeholder="Từ ngày"
          value={minDate}
          onChange={(value) => {
            setPage(0);
            setMinDate(value);
          }}
        />

        <DatePicker
          placeholder="Đến ngày"
          value={maxDate}
          onChange={(value) => {
            setPage(0);
            setMaxDate(value);
          }}
        />

        <div className="filter-divider" />

        <Select
          placeholder="Trạng thái"
          allowClear
          value={statusFilter === "all" ? undefined : statusFilter}
          style={{
            width: 180,
          }}
          onChange={(value) => {
            setPage(0);
            setStatusFilter(value || "all");
          }}
        >
          {statusOptions.map((opt) => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      </div>

      {/* =====================================================
          TABLE
      ===================================================== */}

      <div className="admin-table-wrapper">
        <OnlineTable
          data={items}
          loading={loading}
          onView={(record) => {
            fetchOrderDetail(record.id);
          }}
          onEdit={(record) => {
            setEditingRecord(record);

            setNewStatus(record.status);

            setEditMode(true);

            setModalOpen(true);
          }}
        />
      </div>

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      <AppPagination
        page={page}
        size={pageSize}
        total={total}
        onChange={(p) => {
          setPage(p);
        }}
      />

      {/* =====================================================
          DETAIL MODAL
      ===================================================== */}

      <OrderDetailModal
        open={modalOpen && !editMode}
        record={editingRecord}
        type="online"
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
      />

      {/* =====================================================
          EDIT STATUS MODAL
      ===================================================== */}

      <OnlineOrderEditModal
        open={modalOpen && editMode}
        record={editingRecord}
        statusOptions={statusOptions}
        newStatus={newStatus}
        setNewStatus={setNewStatus}
        onSave={async () => {
          try {
            await updateOrderStatus(editingRecord.id, newStatus);

            setModalOpen(false);
            setEditingRecord(null);
            setNewStatus("");
          } catch (error) {
            // updateOrderStatus đã hiển thị message
          }
        }}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
          setNewStatus("");
        }}
      />
    </>
  );
};

export default StaffOnlineOrders;
