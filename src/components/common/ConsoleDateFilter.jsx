import { DatePicker, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";

export default function ConsoleDateFilter({
  search,
  onSearch,
  placeholder = "Tìm mã đơn...",
  minDate,
  maxDate,
  onMinDate,
  onMaxDate,
  children,
  className = "",
}) {
  return (
    <div
      className={`console-date-filter ${children ? "has-status" : ""} ${className}`.trim()}
    >
      <div className="console-date-row">
        <Input
          aria-label={placeholder}
          allowClear
          prefix={<SearchOutlined />}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={placeholder}
        />
        <DatePicker
          aria-label="Từ ngày"
          placeholder="Từ ngày"
          value={minDate}
          onChange={onMinDate}
          format="DD/MM/YY"
          inputReadOnly
          disabledDate={(date) => !!maxDate && date.isAfter(maxDate, "day")}
        />
        <DatePicker
          aria-label="Đến ngày"
          placeholder="Đến ngày"
          value={maxDate}
          onChange={onMaxDate}
          format="DD/MM/YY"
          inputReadOnly
          disabledDate={(date) => !!minDate && date.isBefore(minDate, "day")}
        />
      </div>
      {children && <div className="console-filter-status">{children}</div>}
    </div>
  );
}
