import { useCallback, useState, useEffect } from "react";
import { voucherPayload } from "../../utils/pricing";
import { Form, Input, message } from "antd";
import dayjs from "dayjs";
import UserHeader from "../../components/user/UserHeader";
import StatsCards from "../../components/common/StatsCards";
import AppPagination from "../../components/common/AppPagination";
import VoucherTable from "../../components/admin/VoucherTable";
import adminVoucherService from "../../services/admin/adminVoucher";
import VoucherCreateModal from "../../components/modal/admin/VoucherCreateModal";
import VoucherEditModal from "../../components/modal/admin/VoucherUpdateModal";
import VoucherDetailDrawer from "../../components/modal/admin/VoucherDetailModal";

const pageSize = 5;

const AdminVouchers = () => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);

  const [detailRecord, setDetailRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // ================= FETCH =================
  const fetchVouchers = useCallback(async () => {
    try {
      setLoading(true);

      const res = await adminVoucherService.getAllVoucher({
        page,
        size: pageSize,
        code: search,
      });

      const data = res.data?.data;

      setItems(data?.content || []);
      setTotal(data?.totalElements || 0);
    } catch {
      message.error("Load voucher thất bại");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVouchers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchVouchers, page, search]);

  const [generating, setGenerating] = useState(false);
  const generateCode = async () => {
    setGenerating(true);
    try {
      const existing = new Set();
      let page = 0;
      let data;
      do {
        const res = await adminVoucherService.getAllVoucher({
          page,
          size: 100,
          sort: "id,asc",
        });
        data = res.data?.data;
        if (!data || !Array.isArray(data.content)) throw new Error();
        data.content.forEach((v) =>
          existing.add(String(v.voucherCode).toUpperCase()),
        );
        page++;
      } while (page < data.totalPages);
      let code;
      do {
        code =
          "JLER" +
          Array.from(
            crypto.getRandomValues(new Uint8Array(8)),
            (v) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[v % 32],
          ).join("");
      } while (existing.has(code));
      createForm.setFieldValue("voucherCode", code);
    } catch {
      message.error("Không tải được các mã hiện có. Thử lại.");
    } finally {
      setGenerating(false);
    }
  };
  // ================= ADD =================
  const handleAdd = async () => {
    try {
      const values = await createForm.validateFields();

      const payload = voucherPayload(values);

      await adminVoucherService.createVoucher(payload);

      message.success("Thêm voucher thành công");
      setOpenAdd(false);
      createForm.resetFields();

      fetchVouchers();
    } catch (e) {
      const errMsg = e.response?.data?.message || "Thêm thất bại";
      message.error(errMsg);
    }
  };

  // ================= EDIT =================
  const handleEdit = async () => {
    try {
      const values = await editForm.validateFields();

      const payload = voucherPayload(values);

      await adminVoucherService.updateVoucher(editingRecord.id, payload);

      message.success("Cập nhật thành công");
      setOpenEdit(false);
      setEditingRecord(null);

      fetchVouchers();
    } catch (e) {
      const errMsg = e.response?.data?.message || "Cập nhật thất bại";
      message.error(errMsg);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      await adminVoucherService.deleteVoucher(id);
      message.success("Xóa thành công");
      fetchVouchers();
    } catch (e) {
      const errMsg = e.response?.data?.message || "Xóa thất bại";
      message.error(errMsg);
    }
  };

  return (
    <>
      {/* HEADER */}
      <UserHeader
        title="Quản lý voucher"
        description="Quản lý Mã khuyến mãi"
        buttonText="Thêm voucher"
        handleAdd={() => {
          createForm.resetFields();
          setOpenAdd(true);
        }}
      />

      {/* STATS */}
      <StatsCards
        loading={loading}
        items={[
          { title: "Tổng voucher", value: total },

          { title: "Hết hạn", value: 0 },
        ]}
      />

      {/* SEARCH */}
      <div className="filter-bar">
        <Input
          placeholder="Tìm mã voucher..."
          allowClear
          onChange={(e) => {
            setPage(0);
            setSearch(e.target.value);
          }}
        />
      </div>

      {/* TABLE */}
      <div className="admin-table-wrapper">
        <VoucherTable
          data={items}
          loading={loading}
          onView={async (record) => {
            try {
              const res = await adminVoucherService.getVoucherDetail(record.id);
              const data = res.data?.data;

              setDetailRecord(data);
              setOpenDetail(true);
            } catch {
              message.error("Không thể tải chi tiết voucher");
            }
          }}
          onEdit={(record) => {
            setEditingRecord(record);
            editForm.setFieldsValue({
              ...record,
              discountType: record.discountType || "AMOUNT",
              discount:
                record.discount /
                (record.discountType === "PERCENT" ? 1 : 1000),
              minOrderValue: record.minOrderValue / 1000,
              startDate: record.startDate ? dayjs(record.startDate) : null,
              endDate: record.endDate ? dayjs(record.endDate) : null,
            });
            setOpenEdit(true);
          }}
          onDelete={handleDelete}
        />
      </div>
      {/* PAGINATION */}
      <AppPagination
        page={page}
        size={pageSize}
        total={total}
        onChange={(p) => setPage(p)}
      />

      {/* DETAIL */}
      <VoucherDetailDrawer
        open={openDetail}
        onClose={() => {
          setOpenDetail(false);
          setDetailRecord(null);
        }}
        data={detailRecord}
      />
      {/* CREATE */}
      <VoucherCreateModal
        generating={generating}
        onGenerateCode={generateCode}
        form={createForm}
        open={openAdd}
        onCancel={() => setOpenAdd(false)}
        onOk={handleAdd}
      />

      {/* EDIT */}
      <VoucherEditModal
        form={editForm}
        open={openEdit}
        onCancel={() => setOpenEdit(false)}
        onOk={handleEdit}
      />
    </>
  );
};

export default AdminVouchers;
