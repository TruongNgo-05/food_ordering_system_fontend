import React from "react";
import { DatePicker, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

export default function CustomerSearch({
  keyword,
  onKeywordChange,
  placeholder = "Tìm kiếm...",
  minDate,
  maxDate,
  onMinDateChange,
  onMaxDateChange,
  showDate = false,
}) {
  return (
    <div
      className={`customer-search ${showDate ? "customer-search--dates" : ""}`}
    >
      <Input
        aria-label={placeholder}
        allowClear
        prefix={<SearchOutlined />}
        placeholder={placeholder}
        value={keyword}
        onChange={(event) => onKeywordChange(event.target.value)}
      />
      {showDate && (
        <DatePicker.RangePicker
          className="customer-date-range"
          classNames={{ popup: { root: "customer-date-popup" } }}
          aria-label="Khoảng thời gian đơn hàng"
          value={[
            minDate ? dayjs(minDate) : null,
            maxDate ? dayjs(maxDate) : null,
          ]}
          format="DD/MM/YY"
          placeholder={["Từ ngày", "Đến ngày"]}
          inputReadOnly
          onChange={(dates) => {
            onMinDateChange(dates?.[0]?.format("YYYY-MM-DD") || "");
            onMaxDateChange(dates?.[1]?.format("YYYY-MM-DD") || "");
          }}
        />
      )}
    </div>
  );
}
