import { getTimeGreeting } from "../../utils/timeGreeting";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ShoppingCartOutlined } from "@ant-design/icons";
import useCompactHeader from "../../hooks/useCompactHeader";
import FoodImage from "../../components/common/FoodImage";
import BrandLogo from "../../components/common/BrandLogo";
import CustomerMenuFilters from "../../components/common/CustomerMenuFilters";
import CustomerMenuHeading from "../../components/customer/CustomerMenuHeading";
import ConfirmOrderModal from "../../components/user/ConfirmOrderModal";
import { T, fmt } from "../../constants/customerTheme";
import { addTableOrderCode } from "../../data/detailOrderTable";
import { getMenuCategories } from "../../services/menuService";
import tableService from "../../services/user/tableService";


const TableOrder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const timeGreeting = getTimeGreeting();
  const greetingName = localStorage.getItem("userFullName") || "Khách";
  const { compact } = useCompactHeader();

  // TABLE

  const tableFromQr = searchParams.get("table") || "";

  const [tableNumber, setTableNumber] = useState(tableFromQr);

  // MENU

  const [foods, setFoods] = useState([]);
  const [foodCatalog, setFoodCatalog] = useState({});
  const [categories, setCategories] = useState([]);

  const [activeCategory, setActiveCategory] = useState(0);
  const [loadedCategory, setLoadedCategory] = useState(0);
  const [search, setSearch] = useState("");

  const [qtyMap, setQtyMap] = useState({});
  const [showCart, setShowCart] = useState(false);
  const [flyingFood, setFlyingFood] = useState(null);
  const cartButtonRef = useRef(null);
  const flyingFoodId = useRef(0);

  const [loading, setLoading] = useState(true);
  const [hasLoadedMenu, setHasLoadedMenu] = useState(false);
  const menuRequestId = useRef(0);

  // ORDER MODAL

  const [showConfirmOrderModal, setShowConfirmOrderModal] = useState(false);

  const [ordering, setOrdering] = useState(false);

  // CUSTOMER INFORMATION

  const [orderFormData, setOrderFormData] = useState({
    note: "",
  });

  // LOAD CATEGORY

  const fetchCategories = useCallback(async () => {
    try {
      setCategories(await getMenuCategories());
    } catch (err) {
      console.error("Lỗi load categories:", err);

      toast.error("Không tải được danh mục");
    }
  }, []);

  // LOAD MENU

  const loadMenuTable = useCallback(async (categoryId = 0) => {
    const requestId = ++menuRequestId.current;
    try {
      setLoading(true);

      const res = await tableService.menuTable({
        table: tableFromQr,
        ...(categoryId !== 0 && { categoryId }),
      });

      const fetchedFoods = (res.data?.foods || []).map((food) => ({
        ...food,
        name: food.name ?? food.foodName ?? food.food_name ?? "",
      }));

      if (requestId === menuRequestId.current) {
        setFoods(fetchedFoods);
        setFoodCatalog((current) => ({
          ...current,
          ...Object.fromEntries(fetchedFoods.map((food) => [food.id, food])),
        }));
        setLoadedCategory(categoryId);

        if (res.data?.table?.tableNumber) {
          setTableNumber(res.data.table.tableNumber);
        }
      }
    } catch (error) {
      if (requestId === menuRequestId.current) {
        console.error("Lỗi load menu:", error);
        toast.error("Không tải được menu");
      }
    } finally {
      if (requestId === menuRequestId.current) {
        setLoading(false);
        setHasLoadedMenu(true);
      }
    }
  }, [tableFromQr]);

  useEffect(() => {
    if (!tableFromQr) {
      setLoading(false);
      toast.warning("Không tìm thấy thông tin bàn");
      return;
    }

    loadMenuTable(activeCategory);
  }, [activeCategory, loadMenuTable, tableFromQr]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // NORMALIZE SEARCH

  const normalizeText = (text = "") => {
    return text
      .toString()
      .replace(/đ/gi, "d")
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
        loadedCategory === activeCategory ||
        String(food.categoryId ?? food.category_id ?? food.category?.id) === String(activeCategory);

      const matchSearch = !keyword || foodName.includes(keyword);

      return matchCategory && matchSearch;
    });
  }, [foods, activeCategory, loadedCategory, search]);

  // SELECTED ITEMS

  const selectedItems = useMemo(() => {
    return Object.entries(qtyMap)
      .filter(([, qty]) => qty > 0)
      .map(([foodId, qty]) => foodCatalog[foodId] && ({
        ...foodCatalog[foodId],
        qty,
      }))
      .filter(Boolean);
  }, [foodCatalog, qtyMap]);

  const cartCount = selectedItems.reduce((sum, item) => sum + item.qty, 0);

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
      await loadMenuTable(activeCategory);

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

  const tableIdentifier = (
    <div className="table-order-table-input-wrap">
      <span className="table-order-table-label">Bàn</span>
      <span className="table-order-table-value">{tableNumber}</span>
    </div>
  );

  // LOADING

  if (loading && !hasLoadedMenu) {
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

        <div className={`table-order-sticky-context jler-qr-header${compact ? " jler-qr-compact" : ""}`}>
          <div className="table-order-header-row">
            <BrandLogo
              as="button"
              className="header-logo-text"
              ariaLabel="Cuộn lên đầu trang"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            />
            <button type="button" className="jler-qr-cart" aria-label="Mở giỏ hàng tại bàn" onClick={() => setShowCart(true)} disabled={!cartCount}>
              <ShoppingCartOutlined />
              {cartCount > 0 && <span>{cartCount}</span>}
            </button>
          </div>

          <CustomerMenuFilters
            localFoods={filteredFoods}
            onSearchSubmit={() => document.getElementById("table-order-menu-results")?.scrollIntoView?.({ behavior: "smooth", block: "start" })}
            keyword={search}
            onKeywordChange={setSearch}
            placeholder="Tìm tên món ăn..."
            categories={categories}
            activeCategoryId={activeCategory}
            resultsTargetId="table-order-menu-results"
            onCategoryChange={setActiveCategory}
            searchRightAddon={compact ? tableIdentifier : null}
          />
        </div>
        <CustomerMenuHeading
          timeGreeting={timeGreeting}
          greetingName={greetingName}
          className="jler-qr-menu-heading"
          titleExtra={compact ? null : tableIdentifier}
        />
        {/* =================================================
            FOOD GRID
        ================================================= */}

        <div id="table-order-menu-results" className="table-order-grid">
          {loading ? (
            <div className="table-order-empty">
              <p>Đang tải món ăn...</p>
            </div>
          ) : filteredFoods.length === 0 ? (
            <div className="table-order-empty">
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
                        onClick={(event) => addFoodToCart(food, event)}
                      >
                        +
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
            Giỏ hàng ({cartCount})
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
