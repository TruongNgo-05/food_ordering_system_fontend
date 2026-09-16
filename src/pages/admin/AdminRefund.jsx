import { useMemo, useState } from "react";
import { Button, Input } from "antd";
import "../../assets/styles/admin/AdminRefund.css";

function IconSearch(props) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconWarn(props) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconArrow(props) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

const ORDERS = [
  {
    id: "DH-24081",
    customer: "Nguyễn Thị Lan",
    amount: 1250000,
    date: "20/08/2026",
    reason: "Đổi trả sản phẩm lỗi",
    hasBank: true,
    bank: "Vietcombank",
    accountNumber: "0071000123456",
    accountHolder: "NGUYEN THI LAN",
  },
  {
    id: "DH-24079",
    customer: "Trần Văn Hùng",
    amount: 480000,
    date: "19/08/2026",
    reason: "Huỷ đơn trước khi giao",
    hasBank: false,
  },
  {
    id: "DH-24076",
    customer: "Phạm Minh Anh",
    amount: 2100000,
    date: "18/08/2026",
    reason: "Giao thiếu hàng",
    hasBank: true,
    bank: "ACB",
    accountNumber: "21598400112",
    accountHolder: "PHAM MINH ANH",
  },
  {
    id: "DH-24071",
    customer: "Lê Thị Hoa",
    amount: 350000,
    date: "17/08/2026",
    reason: "Không đúng mô tả",
    hasBank: false,
  },
  {
    id: "DH-24065",
    customer: "Đỗ Quang Huy",
    amount: 890000,
    date: "16/08/2026",
    reason: "Đổi trả sản phẩm lỗi",
    hasBank: true,
    bank: "Techcombank",
    accountNumber: "19036182223",
    accountHolder: "DO QUANG HUY",
  },
  {
    id: "DH-24058",
    customer: "Vũ Thị Ngọc",
    amount: 615000,
    date: "15/08/2026",
    reason: "Huỷ đơn trước khi giao",
    hasBank: false,
  },
];

const FILTERS = [
  { key: "all", label: "Tất cả" },
  { key: "missing", label: "Thiếu TK" },
  { key: "has", label: "Đã có TK" },
];

function formatVND(n) {
  return n.toLocaleString("vi-VN") + " đ";
}

export default function AdminRefund() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ORDERS.filter((o) => {
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q);
      const matchesFilter =
        filter === "all" ||
        (filter === "missing" && !o.hasBank) ||
        (filter === "has" && o.hasBank);
      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  const missingCount = ORDERS.filter((o) => !o.hasBank).length;

  return (
    <div className="rf-page">
      <div className="rf-shell">
        <div className="rf-head">
          <p className="rf-eyebrow">Hoàn tiền · {missingCount} đơn thiếu TK</p>
          <h1 className="rf-title">Danh sách yêu cầu hoàn tiền</h1>
          <p className="rf-sub">
            Hiển thị <b>{filtered.length}</b> / {ORDERS.length} đơn
          </p>
        </div>

        <div className="rf-controls">
          <div className="rf-search">
            <Input
              prefix={<IconSearch />}
              placeholder="Tìm theo mã đơn hoặc tên khách..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div
            className="rf-tabs"
            role="tablist"
            aria-label="Lọc theo trạng thái TK"
          >
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className="rf-tab"
                data-active={filter === f.key}
                onClick={() => setFilter(f.key)}
                role="tab"
                aria-selected={filter === f.key}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rf-list">
          {filtered.length === 0 && (
            <div className="rf-empty">Không tìm thấy đơn phù hợp.</div>
          )}

          {filtered.map((o) => (
            <div className="rf-ticket" key={o.id}>
              <div className="rf-ticket-body">
                <div className="rf-ticket-top">
                  <span className="rf-code">{o.id}</span>
                  <span className="rf-date">{o.date}</span>
                </div>
                <div className="rf-customer">{o.customer}</div>
                <div className="rf-reason">{o.reason}</div>
                <div className="rf-amount">
                  <span>Số tiền hoàn</span>
                  {formatVND(o.amount)}
                </div>
              </div>

              <div className="rf-perf" aria-hidden="true" />

              <div className="rf-stub">
                {o.hasBank ? (
                  <>
                    <span className="rf-badge ready">
                      <span className="dot" />
                      Đã có TK
                    </span>
                    <div className="rf-bank">
                      <div className="name">{o.bank}</div>
                      <div className="acc">{o.accountNumber}</div>
                      <div className="holder">{o.accountHolder}</div>
                    </div>
                    <Button
                      type="primary"
                      className="rf-btn"
                      icon={<IconArrow />}
                    >
                      Xử lý hoàn tiền
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="rf-badge missing">
                      <span className="dot" />
                      Chưa có TK
                    </span>
                    <Button
                      type="primary"
                      danger
                      className="rf-btn"
                      icon={<IconWarn />}
                    >
                      Liên hệ khách hàng
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
