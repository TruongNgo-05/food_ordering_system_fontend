import { ReloadOutlined } from "@ant-design/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Descriptions,
  Form,
  Input,
  Modal,
  Select,
  Tag,
  message,
} from "antd";
import AppPagination from "../../components/common/AppPagination";
import BaseTable from "../../components/common/BaseTable";
import UserHeader from "../../components/user/UserHeader";
import refundService from "../../services/refundService";

const labels = {
  WAITING_REQUEST: "Chờ thông tin ngân hàng",
  PROCESSING: "Chờ hoàn tiền",
  COMPLETED: "Đã hoàn tiền",
};
const money = (value) => Number(value || 0).toLocaleString("vi-VN") + " đ";
export default function AdminRefund() {
  const [rows, setRows] = useState([]),
    [total, setTotal] = useState(0);
  const [page, setPage] = useState(1),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState();
  const [loading, setLoading] = useState(false),
    [selected, setSelected] = useState(null),
    [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const requestNumber = useRef(0);
  const load = useCallback(async () => {
    const number = ++requestNumber.current;
    setLoading(true);
    try {
      const { data } = await refundService.list({
        page: page - 1,
        size: 10,
        q: query,
        status,
        sort: "id,desc",
      });
      if (number === requestNumber.current) {
        setRows(data.content || []);
        setTotal(data.totalElements || 0);
      }
    } catch (e) {
      message.error(
        e.response?.data?.message || "Không tải được yêu cầu hoàn tiền",
      );
    } finally {
      if (number === requestNumber.current) setLoading(false);
    }
  }, [page, query, status]);
  useEffect(() => {
    void load();
  }, [load]);
  const open = async (row) => {
    try {
      const { data } = await refundService.detail(row.id);
      form.resetFields();
      setSelected(data);
    } catch (e) {
      message.error(e.response?.data?.message || "Không tải được chi tiết");
    }
  };
  const complete = async (values) => {
    if (saving) return;
    setSaving(true);
    try {
      const { data } = await refundService.complete(selected.id, values);
      setSelected(data);
      await load();
      message.success("Đã ghi nhận hoàn tiền");
    } catch (e) {
      message.error(
        e.response?.data?.message || "Không thể ghi nhận hoàn tiền",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="rf-page">
      <UserHeader
        title="Quản lý hoàn tiền"
        description="Đơn online đã thanh toán, bị hủy hoặc giao hàng thất bại"
      />
      <div
        className="filter-bar admin-inline-filter admin-inline-filter--refresh"
        style={{ margin: "20px 0" }}
      >
        <Input.Search
          placeholder="Mã đơn, tên hoặc số điện thoại"
          allowClear
          onSearch={(value) => {
            setQuery(value);
            setPage(1);
          }}
          style={{ width: 320 }}
        />
        <Select
          placeholder="Tất cả trạng thái"
          allowClear
          value={status}
          style={{ width: 230 }}
          options={Object.entries(labels).map(([value, label]) => ({
            value,
            label,
          }))}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <Button
          className="admin-filter-refresh"
          aria-label="Làm mới"
          icon={<ReloadOutlined />}
          onClick={load}
        >
          <span className="admin-filter-refresh-label">Làm mới</span>
        </Button>
      </div>
      <div className="admin-table-wrapper">
        <BaseTable
          loading={loading}
          data={rows}
          columns={[
            {
              title: "Mã đơn",
              dataIndex: "orderCode",
              render: (orderCode) => <strong>{orderCode}</strong>,
            },
            {
              title: "Khách hàng",
              render: (_, r) => (
                <>
                  {r.customerName}
                  <br />
                  {r.customerPhone}
                </>
              ),
            },
            {
              title: "Lý do",
              render: (_, r) =>
                r.orderStatus === "DELIVERY_FAILED"
                  ? "Giao thất bại / khách không nhận"
                  : "Đơn đã hủy",
            },
            { title: "Số tiền", dataIndex: "amount", render: money },
            {
              title: "Trạng thái",
              dataIndex: "status",
              render: (s) => (
                <Tag
                  color={
                    s === "COMPLETED"
                      ? "green"
                      : s === "PROCESSING"
                        ? "blue"
                        : "gold"
                  }
                >
                  {labels[s]}
                </Tag>
              ),
            },
            {
              title: "Thao tác",
              render: (_, r) => (
                <Button onClick={() => open(r)}>
                  {r.status === "PROCESSING" ? "Xử lý hoàn tiền" : "Chi tiết"}
                </Button>
              ),
            },
          ]}
        />
      </div>
      <AppPagination
        page={page - 1}
        size={10}
        total={total}
        onChange={(p) => setPage(p + 1)}
      />
      <Modal
        title={`Hoàn tiền · ${selected?.orderCode || ""}`}
        open={!!selected}
        onCancel={() => {
          if (!saving) setSelected(null);
        }}
        footer={null}
        destroyOnHidden
      >
        {selected && (
          <>
            <Descriptions
              column={1}
              bordered
              size="small"
              items={[
                {
                  key: "name",
                  label: "Khách",
                  children: selected.customerName,
                },
                {
                  key: "phone",
                  label: "Điện thoại",
                  children: selected.customerPhone,
                },
                {
                  key: "amount",
                  label: "Số tiền phải hoàn",
                  children: <strong>{money(selected.amount)}</strong>,
                },
                {
                  key: "bank",
                  label: "Ngân hàng",
                  children: selected.bankName || "Chưa cung cấp",
                },
                {
                  key: "account",
                  label: "Số tài khoản",
                  children: selected.bankAccountNumber || "—",
                },
                {
                  key: "holder",
                  label: "Chủ tài khoản",
                  children: selected.bankAccountName || "—",
                },
                {
                  key: "status",
                  label: "Trạng thái",
                  children: labels[selected.status],
                },
              ]}
            />
            {selected.status === "WAITING_REQUEST" && (
              <Alert
                style={{ marginTop: 16 }}
                type="warning"
                title="Khách vào Chi tiết đơn hàng để gửi tài khoản nhận tiền. Có thể liên hệ khách qua số điện thoại phía trên."
              />
            )}
            {selected.status === "COMPLETED" && (
              <Descriptions
                column={1}
                items={[
                  {
                    key: "tx",
                    label: "Mã giao dịch",
                    children: selected.transactionId,
                  },
                  {
                    key: "time",
                    label: "Đã hoàn lúc",
                    children: selected.completedAt
                      ? new Date(selected.completedAt).toLocaleString("vi-VN")
                      : "—",
                  },
                  {
                    key: "note",
                    label: "Ghi chú",
                    children: selected.note || "—",
                  },
                ]}
              />
            )}
            {selected.status === "PROCESSING" && (
              <Form
                form={form}
                layout="vertical"
                onFinish={complete}
                style={{ marginTop: 20 }}
              >
                <Form.Item
                  label="Mã giao dịch chuyển tiền hoàn"
                  name="transactionId"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Nhập mã giao dịch ngân hàng",
                    },
                  ]}
                >
                  <Input maxLength={255} />
                </Form.Item>
                <Form.Item label="Ghi chú" name="note">
                  <Input.TextArea maxLength={2000} rows={2} />
                </Form.Item>
                <Form.Item
                  name="confirmed"
                  valuePropName="checked"
                  rules={[
                    {
                      validator: (_, v) =>
                        v
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error("Vui lòng xác nhận đã chuyển tiền"),
                            ),
                    },
                  ]}
                >
                  <Checkbox>
                    Tôi đã chuyển đủ {money(selected.amount)} tới đúng tài khoản
                    phía trên.
                  </Checkbox>
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={saving}>
                  Ghi nhận đã hoàn tiền
                </Button>
              </Form>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
