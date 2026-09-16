import React from "react";
import { Button } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import BaseTable from "../common/BaseTable";
import { fmt } from "../../constants/customerTheme";

const FoodItemTable = ({
  data = [],
  loading = false,
  showCompletion = false,
  completedItems = new Set(),
  itemKeyPrefix = "item",
  onCompleteItem,
}) => {
  const columns = [
    {
      title: "Món ăn",
      dataIndex: "foodName",
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      align: "center",
    },
    {
      title: "Giá",
      dataIndex: "price",
      align: "right",
      render: (v) => fmt(v),
    },
    {
      title: "Thành tiền",
      align: "right",
      render: (_, r) => fmt(r.price * r.quantity),
    },
  ];

  if (showCompletion) {
    columns.push({
      title: "Trạng thái",
      align: "center",
      render: (_, record) => {
        const itemKey = `${itemKeyPrefix}-${record.id}`;
        const completed = completedItems.has(itemKey);

        return (
          <Button
            size="small"
            type={completed ? "default" : "primary"}
            icon={<CheckOutlined />}
            disabled={completed}
            onClick={() => onCompleteItem(itemKey)}
          >
            {completed ? "Đã xong" : "Đã nhận"}
          </Button>
        );
      },
    });
  }

  const tableData = data.map((it, index) => ({
    id: index,
    ...it,
  }));

  return <BaseTable columns={columns} data={tableData} loading={loading} />;
};

export default FoodItemTable;
