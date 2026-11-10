import ConsoleDateFilter from "../../components/common/ConsoleDateFilter";
import { useState, useEffect, useCallback } from "react";
import { Select, message } from "antd";
import UserHeader from "../../components/user/UserHeader";
import AppPagination from "../../components/common/AppPagination";
import BookingTable from "../../components/staff/BookingTable";
import bookingStaffService from "../../services/staff/bookingStaffService";
import BookingDetailModal from "../../components/modal/staff/BookingDetailModal";
import BookingEditModal from "../../components/modal/staff/BookingEditModal";
import dayjs from "dayjs";

const pageSize = 5;

const StaffTableBookings = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [, setEditMode] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [minDate, setMinDate] = useState(null);
  const [maxDate, setMaxDate] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [bookingDetail, setBookingDetail] = useState(null);
  const getBookingStatusLabel = (status) => {
    const map = {
      PENDING: "Chờ xác nhận",
      CONFIRMED: "Đã xác nhận",
      COMPLETED: "Khách đã đến",
      CANCELED: "Đã hủy",
    };

    return map[status] || "Không xác định";
  };
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        size: pageSize,
        sort: "id,desc",
      };

      if (search.trim()) {
        if (/^[+\d\s.-]+$/.test(search.trim()))
          params.customerPhone = search.trim();
        else params.reservationCode = search.trim();
      }
      if (statusFilter !== "all") params.status = statusFilter;
      if (minDate) {
        params.minDate = dayjs(minDate).format("YYYY-MM-DD");
      }

      if (maxDate) {
        params.maxDate = dayjs(maxDate).format("YYYY-MM-DD");
      }

      const res = await bookingStaffService.getAllBooking(params);

      const pageData = res?.data?.data || {};

      setItems(
        (pageData.content || []).map((item) => ({
          id: item.id,
          reservationCode: item.reservationCode,
          customerName: item.customerName,
          customerPhone: item.customerPhone,
          tableNumber: item.tableNumber,
          reservationTime: item.reservationTime,
          status: item.status,
          statusLabel: getBookingStatusLabel(item.status),
        })),
      );

      setTotal(pageData.totalElements || 0);
    } catch {
      message.error("Không tải được danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, minDate, maxDate]);

  const fetchBookingDetail = async (id) => {
    try {
      setDetailLoading(true);

      const res = await bookingStaffService.getDetailBooking(id);

      setBookingDetail(res?.data?.data);

      setDetailModalOpen(true);
    } catch {
      message.error("Không lấy được chi tiết đặt bàn");
    } finally {
      setDetailLoading(false);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      if (status === "CONFIRMED") {
        await bookingStaffService.confirmBooking(id);
      } else if (status === "CANCELED") {
        await bookingStaffService.cancelBooking(id);
      }

      message.success("Cập nhật trạng thái thành công");

      setModalOpen(false);
      setEditingRecord(null);
      setNewStatus("");

      fetchOrders();
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Cập nhật trạng thái thất bại",
      );
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <>
      <UserHeader
        title="Quản lý đặt bàn"
        description="Theo dõi các yêu cầu đặt bàn và xác nhận"
      />

      <ConsoleDateFilter
        search={search}
        onSearch={(value) => {
          setPage(0);
          setSearch(value);
        }}
        placeholder="Tìm mã hoặc số điện thoại..."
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
          placeholder="Trạng thái"
          allowClear
          style={{ width: 150 }}
          onChange={(v) => {
            setPage(0);
            setStatusFilter(v || "all");
          }}
          value={statusFilter === "all" ? undefined : statusFilter}
          options={[
            { value: "PENDING", label: "Chờ xác nhận" },
            { value: "CONFIRMED", label: "Đã xác nhận" },
            { value: "COMPLETED", label: "Khách đã đến" },
            { value: "CANCELED", label: "Đã hủy" },
          ]}
        />
      </ConsoleDateFilter>
      <div className="admin-table-wrapper">
        <BookingTable
          data={items}
          loading={loading}
          onView={(record) => {
            fetchBookingDetail(record.id);
          }}
          onEdit={(record) => {
            setEditingRecord(record);
            setNewStatus(record.status);
            setEditMode(true);
            setModalOpen(true);
          }}
        />
      </div>
      <BookingDetailModal
        open={detailModalOpen}
        loading={detailLoading}
        booking={bookingDetail}
        onClose={() => {
          setDetailModalOpen(false);
          setBookingDetail(null);
        }}
      />
      <BookingEditModal
        open={modalOpen}
        record={editingRecord}
        newStatus={newStatus}
        setNewStatus={setNewStatus}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={(status) => updateBookingStatus(editingRecord.id, status)}
      />
      <AppPagination
        page={page}
        size={pageSize}
        total={total}
        onChange={(p) => {
          setPage(p);
        }}
      />
    </>
  );
};

export default StaffTableBookings;
