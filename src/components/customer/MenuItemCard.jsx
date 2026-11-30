import { ShoppingCartOutlined, HeartOutlined, HeartFilled } from "@ant-design/icons";
import { T, fmt } from "../../constants/customerTheme";
import FoodImage from "../common/FoodImage";

export default function MenuItemCard({
  item,
  isFav,
  onToggleFav,
  onAdd,
  onClick,
  compact = false,
}) {
  const unavailable = item.status === false;

  return (
    <div
      onClick={onClick}
      className={`menu-item-card ${compact ? "compact" : "normal"} ${unavailable ? "is-unavailable" : ""}`}
      style={{ backgroundColor: T.card, borderColor: T.border }}
    >
      {/* Thumbnail */}
      <div
        className="menu-item-thumbnail"
        style={{ background: T.primaryLight }}
      >
        <div className="menu-item-thumbnail-img">
          <FoodImage
            src={item.image}
            alt={item.name}
            bg="#201e19"
            size="100%"
            radius={0}
            textSize={compact ? 62 : 72}
          />
        </div>
        <button
          type="button"
          aria-label={isFav ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          aria-pressed={isFav}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav(item.id, e);
          }}
          className={`menu-item-fav-btn ${isFav ? "is-favorite" : ""}`}
        >
          {isFav ? <HeartFilled /> : <HeartOutlined />}
        </button>
      </div>

      {/* Info */}
      <div className="menu-item-info">
        <p
          className={`menu-item-name ${compact ? "compact" : "normal"} ${unavailable ? "is-unavailable" : ""}`}
          style={{ color: T.text }}
        >
          {item.name}
        </p>
        <p
          className={`menu-item-desc ${compact ? "compact" : "normal"} ${unavailable ? "is-unavailable" : ""}`}
          style={{ color: T.sub }}
        >
          {item.desc}
        </p>
        <div className="menu-item-rating">
          <span className="menu-item-rating-star">★</span>
          <span className="menu-item-rating-value">{item.rating}</span>
          <span className="menu-item-rating-sep">·</span>
          <span className="menu-item-rating-sold">
            {item.soldCount ?? 0} Đã bán
          </span>
        </div>
        <div className="menu-item-price-row">
          <span
            className={`menu-item-price ${compact ? "compact" : "normal"} ${unavailable ? "is-unavailable" : ""}`}
            style={{ color: T.primary }}
          >
            {fmt(item.price)}
          </span>
        </div>

        <div className="menu-item-actions">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(item, e);
            }}
            aria-label={unavailable ? "Tạm hết" : "Thêm vào giỏ hàng"}
            disabled={unavailable}
            className="menu-item-action-btn add"
            style={{ backgroundColor: T.primary }}
          >
            {unavailable ? (
              "Tạm hết"
            ) : (
              <>
                <ShoppingCartOutlined className="menu-cart-icon" />
                <span className="menu-cart-label">Thêm vào giỏ</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClick?.();
            }}
            className="menu-item-action-btn detail"
            style={{ borderColor: T.border, color: T.text }}
          >
            Xem chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}
