import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import FoodImage from "../../components/common/FoodImage";
import BrandLogo from "../../components/common/BrandLogo";
import CustomerMenuFilters from "../../components/common/CustomerMenuFilters";
import ConfirmOrderModal from "../../components/user/ConfirmOrderModal";
import { T, fmt } from "../../constants/customerTheme";
import { addTableOrderCode } from "../../data/detailOrderTable";
import { getCategories } from "../../services/userService";
import tableService from "../../services/user/tableService";

const getTimeGreeting = (hour) => {
  if (hour < 5 || hour >= 18) return "Chào buổi tối";
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 13) return "Chào buổi trưa";
  return "Chào buổi chiều";
};

const TableOrder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const timeGreeting = getTimeGreeting(new Date().getHours());

  // TABLE

  const tableFromQr = searchParams.get("table") || "";

  const [tableNumber, setTableNumber] = useState(tableFromQr);

  // MENU

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);

  const [activeCategory, setActiveCategory] = useState(0);
  const [search, setSearch] = useState("");
  const [searchPlaceholder, setSearchPlaceholder] = useState("");

  const [qtyMap, setQtyMap] = useState({});
  const [showCart, setShowCart] = useState(false);
  const [flyingFood, setFlyingFood] = useState(null);
  const cartButtonRef = useRef(null);
  const flyingFoodId = useRef(0);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const text = "Tìm món ăn...";
    let index = 0;
    let deleting = false;
    let timeoutId;

    const animatePlaceholder = () => {
      index += deleting ? -1 : 1;
      setSearchPlaceholder(text.slice(0, index));

      if (index === text.length) deleting = true;
      if (index === 0) deleting = false;

      const delay =
        index === text.length ? 900 : index === 0 ? 400 : deleting ? 65 : 105;
      timeoutId = window.setTimeout(animatePlaceholder, delay);
    };

    timeoutId = window.setTimeout(animatePlaceholder, 400);
    return () => window.clearTimeout(timeoutId);
  }, []);

  // ORDER MODAL

  const [showConfirmOrderModal, setShowConfirmOrderModal] = useState(false);

  const [ordering, setOrdering] = useState(false);

  // CUSTOMER INFORMATION

  const [orderFormData, setOrderFormData] = useState({
    note: "",
  });

  // LOAD CATEGORY

  const fetchCategories = async () => {
    try {
      const res = await getCategories();

      const list = res.data?.data?.content || [];

      setCategories([
        {
          id: 0,
          name: "Tất cả",
        },
        ...list.map((cat) => ({
          id: cat.id,
          name: cat.name,
        })),
      ]);
    } catch (err) {
      console.error("Lỗi load categories:", err);

      toast.error("Không tải được danh mục");
    }
  };

  // LOAD MENU

  const loadMenuTable = useCallback(async () => {
    try {
      setLoading(true);

      const res = await tableService.menuTable({
        table: tableFromQr,
      });

      const fetchedFoods = res.data?.foods || [];

      setFoods(fetchedFoods);

      if (res.data?.table?.tableNumber) {
        setTableNumber(res.data.table.tableNumber);
      }
    } catch (error) {
      console.error("Lỗi load menu:", error);

      toast.error("Không tải được menu");
    } finally {
      setLoading(false);
    }
  }, [tableFromQr]);

  // INITIAL LOAD

  useEffect(() => {
    if (!tableFromQr) {
      setLoading(false);

      toast.warning("Không tìm thấy thông tin bàn");

      return;
    }

    loadMenuTable();
    fetchCategories();
  }, [loadMenuTable, tableFromQr]);

  // NORMALIZE SEARCH

  const normalizeText = (text = "") => {
    return text
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  };

  // FILTER FOOD

  const filteredFoods = useMemo(() => {
    const keyword = normalizeText(search);

    return foods.filter((food) => {
      const foodName = normalizeText(
        food.name || food.foodName || food.food_name || "",
      );

      const matchCategory =
        activeCategory === 0 ||
        food.categoryId === activeCategory ||
        food.category_id === activeCategory;

      const matchSearch = !keyword || foodName.includes(keyword);

      return matchCategory && matchSearch;
    });
  }, [foods, activeCategory, search]);

  // SELECTED ITEMS

  const selectedItems = useMemo(() => {
    return foods
      .filter((food) => (qtyMap[food.id] || 0) > 0)
      .map((food) => ({
        ...food,
        qty: qtyMap[food.id],
      }));
  }, [foods, qtyMap]);

  // SUBTOTAL

  const subtotal = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * item.qty,
      0,
    );
  }, [selectedItems]);

  // UPDATE QUANTITY

  const updateQty = (foodId, delta) => {
    setQtyMap((prev) => {
      const next = Math.max(0, (prev[foodId] || 0) + delta);

      if (next === 0) {
        const clone = {
          ...prev,
        };

        delete clone[foodId];

        return clone;
      }

      return {
        ...prev,
        [foodId]: next,
      };
    });
  };

  const addFoodToCart = (food, event) => {
    updateQty(food.id, 1);

    const cartButton = cartButtonRef.current;
    if (!cartButton) return;

    const source = event.currentTarget.getBoundingClientRect();
    const target = cartButton.getBoundingClientRect();
    const startX = source.left + source.width / 2 - 22;
    const startY = source.top + source.height / 2 - 22;

    setFlyingFood({
      id: ++flyingFoodId.current,
      image: food.image,
      name: food.name,
      startX,
      startY,
      deltaX: target.left + target.width / 2 - (startX + 22),
      deltaY: target.top + target.height / 2 - (startY + 22),
    });
  };

  const removeSelectedItem = (foodId) => {
    setQtyMap((prev) => {
      const next = { ...prev };

      delete next[foodId];

      return next;
    });
  };

  // CLICK GỬI GỌI MÓN

  const submitTableOrder = () => {
    if (!tableNumber.trim()) {
      toast.warning("Không tìm thấy số bàn");

      return;
    }

    if (selectedItems.length === 0) {
      toast.warning("Vui lòng chọn ít nhất 1 món");

      return;
    }

    setShowCart(false);
    setShowConfirmOrderModal(true);
  };

  // FORM CHANGE

  const handleFormInputChange = (field, value) => {
    setOrderFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // CONFIRM CREATE TABLE ORDER

  const confirmOrderSubmit = async () => {
    if (ordering) {
      return;
    }

    // VALIDATE ITEMS

    if (selectedItems.length === 0) {
      setShowConfirmOrderModal(false);
      toast.warning("Vui lòng chọn món");

      return;
    }

    try {
      setOrdering(true);
      const payload = {
        tableNumber: tableNumber.trim(),

        customerName: "",

        customerPhone: "",

        note: orderFormData.note?.trim() || "",

        items: selectedItems.map((item) => ({
          foodId: item.id,
          quantity: item.qty,
        })),
      };

      // CALL API

      const response = await tableService.orderTable(payload);

      const orderData = response.data?.data || response.data || {};
      const orderCode =
        orderData.orderCode ||
        orderData.order_code ||
        orderData.code ||
        orderData.orderId ||
        orderData.order_id;

      addTableOrderCode(tableNumber.trim(), orderCode);

      // SUCCESS

      setQtyMap({});

      setOrderFormData({
        note: "",
      });

      setShowConfirmOrderModal(false);

      toast.success("Gọi món thành công");

      // Load lại menu / trạng thái bàn
      await loadMenuTable();

      // Giữ nguyên QR bàn
      navigate(`/table-order?table=${tableNumber}`, {
        replace: true,
      });
    } catch (error) {
      console.error("Lỗi tạo order tại bàn:", error);

      toast.error(error?.response?.data?.message || "Không thể tạo đơn hàng");
    } finally {
      setShowConfirmOrderModal(false);
      setOrdering(false);
    }
  };

  // LOADING

  if (loading) {
    return (
      <div
        className="layout--customer-page customer-table-order-page"
        style={{
          background: T.bg,
        }}
      >
        <div className="customer-table-order-container">
          <h3>Đang tải menu...</h3>
        </div>
      </div>
    );
  }

  // RENDER

  return (
    <div
      className="layout--customer-page customer-table-order-page"
      style={{
        background: T.bg,
      }}
    >
      <div className="customer-table-order-container">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="table-order-sticky-context">
          <div className="table-order-header-row">
            <BrandLogo
              as="button"
              ariaLabel="Cuộn lên đầu trang"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            />
            <span className="table-order-greeting">{timeGreeting}</span>
            <div className="table-order-table-input-wrap">
              <label>Số bàn</label>
              <span className="table-order-table-value">{tableNumber}</span>
            </div>
          </div>

          <CustomerMenuFilters
            keyword={search}
            onKeywordChange={setSearch}
            placeholder={searchPlaceholder}
            categories={categories}
            activeCategoryId={activeCategory}
            resultsTargetId="table-order-menu-results"
            onCategoryChange={(id) => setActiveCategory(id)}
          />
        </div>
        {/* =================================================
            FOOD GRID
        ================================================= */}

        <div id="table-order-menu-results" className="table-order-grid">
          {filteredFoods.length === 0 ? (
            <div
              style={{
                width: "100%",
                textAlign: "center",
                padding: "40px 0",
              }}
            >
              <p>Không tìm thấy món ăn</p>
            </div>
          ) : (
            filteredFoods.map((food) => {
              const qty = qtyMap[food.id] || 0;

              return (
                <div
                  className={`table-order-card ${food.status === false ? "is-unavailable" : ""}`}
                  key={food.id}
                >
                  {/* FOOD */}

                  <div className="table-order-card-top">
                    <FoodImage
                      src={food.image}
                      size={68}
                      radius={12}
                      textSize={34}
                    />

                    <div className="table-order-meta">
                      <p className="name">{food.name}</p>

                      <p className="price">{fmt(food.price)}</p>
                    </div>
                  </div>

                  {/* QUANTITY */}

                  {food.status === false ? (
                    <div className="table-order-unavailable">
                      <span>Tạm hết</span>
                    </div>
                  ) : (
                    <div className="table-order-actions">
                      <button
                        onClick={() => updateQty(food.id, -1)}
                        disabled={qty === 0}
                      >
                        −
                      </button>

                      <span>{qty}</span>

                      <button
                        disabled={food.status === false}
                        onClick={(event) => addFoodToCart(food, event)}
                      >
                        {food.status === false ? "Tạm hết" : "+"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* =================================================
            SUMMARY
        ================================================= */}

        <div className="table-order-summary">
          <button
            ref={cartButtonRef}
            className="table-order-cart-button"
            onClick={() => setShowCart(true)}
            disabled={selectedItems.length === 0}
          >
            Giỏ hàng ({selectedItems.reduce((sum, item) => sum + item.qty, 0)})
          </button>
        </div>

        {flyingFood && (
          <div
            key={flyingFood.id}
            className="table-order-flying-food"
            style={{
              left: flyingFood.startX,
              top: flyingFood.startY,
              "--fly-x": `${flyingFood.deltaX}px`,
              "--fly-y": `${flyingFood.deltaY}px`,
            }}
            aria-hidden="true"
            onAnimationEnd={() => setFlyingFood(null)}
          >
            <FoodImage
              src={flyingFood.image}
              size={44}
              radius={22}
              textSize={22}
            />
          </div>
        )}

        {showCart && (
          <div
            className="table-order-cart-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowCart(false);
              }
            }}
          >
            <section
              className="table-order-cart-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="table-order-cart-title"
            >
              <div className="table-order-cart-header">
                <div>
                  <p>Đơn gọi món tại bàn {tableNumber}</p>
                  <h2 id="table-order-cart-title">Giỏ hàng</h2>
                </div>

                <button
                  className="table-order-cart-close"
                  onClick={() => setShowCart(false)}
                  aria-label="Đóng giỏ hàng"
                >
                  ×
                </button>
              </div>

              <div className="table-order-cart-list">
                {selectedItems.map((item) => (
                  <div className="table-order-cart-item" key={item.id}>
                    <FoodImage
                      src={item.image}
                      size={56}
                      radius={8}
                      textSize={28}
                    />

                    <div className="table-order-cart-item-info">
                      <strong>{item.name}</strong>
                      <span>{fmt(item.price)} / món</span>
                    </div>

                    <div className="table-order-cart-actions">
                      <button onClick={() => updateQty(item.id, -1)}>-</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)}>+</button>
                    </div>

                    <strong className="table-order-cart-item-total">
                      {fmt(Number(item.price || 0) * item.qty)}
                    </strong>

                    <button
                      className="table-order-cart-remove"
                      onClick={() => removeSelectedItem(item.id)}
                      aria-label={`Xóa ${item.name}`}
                    >
                      Xóa
                    </button>
                  </div>
                ))}
              </div>

              <div className="table-order-cart-total">
                <span>Tạm tính</span>
                <strong>{fmt(subtotal)}</strong>
              </div>

              <label className="table-order-cart-note">
                <span>Ghi chú cho nhà hàng</span>
                <textarea
                  value={orderFormData.note}
                  onChange={(event) =>
                    handleFormInputChange("note", event.target.value)
                  }
                  placeholder="Ví dụ: ít cay, không hành..."
                  rows={3}
                />
              </label>

              <div className="table-order-cart-footer">
                <button
                  className="table-order-cart-continue"
                  onClick={() => {
                    setShowCart(false);
                    navigate(`/table-order?table=${tableNumber}`);
                  }}
                >
                  Tiếp tục chọn món
                </button>
                <button
                  className="table-order-cart-submit"
                  onClick={submitTableOrder}
                >
                  Gửi gọi món
                </button>
              </div>
            </section>
          </div>
        )}

        {/* =================================================
            CONFIRM ORDER MODAL
        ================================================= */}

        <ConfirmOrderModal
          open={showConfirmOrderModal}
          loading={ordering}
          onCancel={() => {
            if (ordering) {
              return;
            }

            setShowConfirmOrderModal(false);
            setShowCart(true);
          }}
          onConfirm={confirmOrderSubmit}
        />
      </div>
    </div>
  );
};

export default TableOrder;
