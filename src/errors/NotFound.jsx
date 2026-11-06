import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftOutlined,
  HomeOutlined,
  CoffeeOutlined,
} from "@ant-design/icons";

export default function NotFound() {
  return (
    <main className="restaurant-404">
      <Link to="/" className="restaurant-404-brand">
        <CoffeeOutlined /> JLER SKY RESTAURANT
      </Link>
      <section className="restaurant-404-card">
        <span className="restaurant-404-eyebrow">MỘT CHÚT LẠC ĐƯỜNG</span>
        <div className="restaurant-404-number" aria-hidden="true">
          4
          <span>
            <CoffeeOutlined />
          </span>
          4
        </div>
        <h1>Trang bạn tìm chưa có trong thực đơn</h1>
        <p>
          Đường dẫn có thể đã thay đổi hoặc trang không còn tồn tại. Mời bạn trở
          về để tiếp tục khám phá những món ngon.
        </p>
        <div className="restaurant-404-actions">
          <Link to="/" className="restaurant-404-primary">
            <HomeOutlined /> Về trang chủ
          </Link>
          <Link to="/blog">
            <ArrowLeftOutlined /> Khám phá nhà hàng
          </Link>
        </div>
        <span className="restaurant-404-code">
          LỖI 404 · KHÔNG TÌM THẤY TRANG
        </span>
      </section>
      <footer>Hương vị quen thuộc, trải nghiệm trọn vẹn.</footer>
    </main>
  );
}
