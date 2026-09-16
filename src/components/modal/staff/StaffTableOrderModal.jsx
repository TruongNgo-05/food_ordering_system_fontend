import React, { useEffect, useMemo, useState } from "react";
import { Button, Empty, Input, Modal, Spin, message } from "antd";
import FoodImage from "../../common/FoodImage";
import { addTableOrderCode } from "../../../data/detailOrderTable";
import { getCategories } from "../../../services/userService";
import tableService from "../../../services/user/tableService";

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const StaffTableOrderModal = ({ open, table, onClose }) => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(0);
  const [search, setSearch] = useState("");
  const [qtyMap, setQtyMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    if (!open || !table) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const [menuResponse, categoryResponse] = await Promise.all([
          tableService.menuTable({ table: table.tableNumber }),
          getCategories(),
        ]);
        setFoods(menuResponse.data?.foods || []);
        setCategories([
          { id: 0, name: "Tất cả" },
          ...(categoryResponse.data?.data?.content || []),
        ]);
        setQtyMap({});
        setSearch("");
        setActiveCategory(0);
      } catch (error) {
        message.error(error?.response?.data?.message || "Không tải được thực đơn");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [open, table]);

  const filteredFoods = useMemo(() => {
    const keyword = normalizeText(search);

    return foods.filter((food) => {
      const name = normalizeText(food.name || food.foodName || food.food_name);
      const categoryId = food.categoryId ?? food.category_id;
      return (
        (!keyword || name.includes(keyword)) &&
        (activeCategory === 0 || categoryId === activeCategory)
      );
    });
  }, [foods, search, activeCategory]);

  const selectedItems = foods.filter((food) => (qtyMap[food.id] || 0) > 0);
  const total = selectedItems.reduce(
    (sum, food) => sum + Number(food.price || 0) * qtyMap[food.id],
    0,
  );

  const updateQuantity = (foodId, delta) => {
    setQtyMap((current) => ({
      ...current,
      [foodId]: Math.max(0, (current[foodId] || 0) + delta),
    }));
  };

  const submitOrder = async () => {
    if (!table || selectedItems.length === 0) {
      message.warning("Vui lòng chọn ít nhất một món");
      return;
    }

    try {
      setOrdering(true);
      const response = await tableService.orderTable({
        tableNumber: table.tableNumber,
        customerName: "",
        customerPhone: "",
        note: "Nhân viên gọi món thủ công",
        items: selectedItems.map((food) => ({
          foodId: food.id,
          quantity: qtyMap[food.id],
        })),
      });
      const orderData = response.data?.data || response.data || {};
      const orderCode =
        orderData.orderCode ||
        orderData.order_code ||
        orderData.code ||
        orderData.orderId ||
        orderData.order_id;

      addTableOrderCode(table.tableNumber, orderCode);
      message.success(`Đã gọi món cho ${table.tableNumber}`);
      onClose(true);
    } catch (error) {
      message.error(error?.response?.data?.message || "Không thể gọi món");
    } finally {
      setOrdering(false);
    }
  };

  return (
    <Modal
      open={open}
      title={`Gọi món thủ công · ${table?.tableNumber || ""}`}
      onCancel={() => onClose(false)}
      footer={null}
      width={860}
      destroyOnHidden
    >
      <div className="staff-order-modal__toolbar">
        <Input.Search
          allowClear
          placeholder="Tìm món ăn..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="staff-order-modal__categories">
          {categories.map((category) => (
            <Button
              key={category.id}
              type={activeCategory === category.id ? "primary" : "default"}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      <Spin spinning={loading}>
        <div className="staff-order-modal__grid">
          {filteredFoods.length === 0 ? (
            <Empty description="Không có món phù hợp" />
          ) : (
            filteredFoods.map((food) => (
              <div className="staff-order-modal__food" key={food.id}>
                <FoodImage src={food.image} size={72} radius={8} textSize={24} />
                <div className="staff-order-modal__food-info">
                  <strong>{food.name || food.foodName}</strong>
                  <span>{Number(food.price || 0).toLocaleString("vi-VN")}đ</span>
                  <div className="staff-order-modal__quantity">
                    <Button size="small" onClick={() => updateQuantity(food.id, -1)}>
                      −
                    </Button>
                    <b>{qtyMap[food.id] || 0}</b>
                    <Button size="small" onClick={() => updateQuantity(food.id, 1)}>
                      +
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Spin>

      <div className="staff-order-modal__footer">
        <strong>Tạm tính: {total.toLocaleString("vi-VN")}đ</strong>
        <Button type="primary" loading={ordering} onClick={submitOrder}>
          Xác nhận gọi món
        </Button>
      </div>
    </Modal>
  );
};

export default StaffTableOrderModal;
