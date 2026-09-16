# 🍽️ Hệ Thống Đặt Hàng Nhà Hàng - Frontend

Ứng dụng web Online và trực tiếp tại nhà hàng với giao diện khách hàng, nhân viên và bảng điều khiển quản trị viên.

**Live Demo**: [Vercel Deployment](#)  
**Backend API**: [GitHub Backend](https://github.com/TruongNgo-05/food_ordering_system_backend)

---

## 📋 Mục Lục

- [Tính Năng Chính](#tính-năng-chính)
- [Cài Đặt & Setup](#cài-đặt--setup)
- [Hướng Dẫn Sử Dụng](#hướng-dẫn-sử-dụng)
- [Xác Thực & Phân Quyền](#xác-thực--phân-quyền)

---

## Tính Năng Chính

### Khách Hàng (Customer)

- Duyệt menu thực phẩm với bộ lọc & tìm kiếm
- Quản lý giỏ hàng (thêm, xóa, cập nhật số lượng)
- Theo dõi đơn hàng thời gian thực
- Lưu yêu thích các món ăn
- Đặt bàn & đặt hàng
- Xem lịch sử đơn hàng
- Chat hỗ trợ trực tiếp (WebSocket)
- Thanh toán an toàn (Sepay)
- Quản lý tài khoản & địa chỉ

### Nhân Viên (Staff)

- Xem danh sách đơn hàng đang chờ
- Cập nhật trạng thái đơn hàng
- Chat với khách hàng
- Quản lý thông tin cá nhân
- Xem báo cáo bán hàng

### 🔐 Quản Trị Viên (Admin)

- Bảng điều khiển thống kê chi tiết
- Quản lý toàn bộ người dùng (Customer, Staff, Admin)
- Quản lý menu thực phẩm
- Quản lý danh mục món ăn
- Quản lý toàn bộ đơn hàng
- Quản lý voucher & khuyến mãi
- Xem đánh giá & feedback khách hàng
- Báo cáo doanh thu & thống kê
- Quản lý cấu hình hệ thống

---

## Công Nghệ

| Công Nghệ           | Phiên Bản | Mục Đích                |
| ------------------- | --------- | ----------------------- | --- |
| **React**           | 19.2.4    | UI Framework            |
| **Vite**            | 7.3.1     | Build tool & Dev server |
| **React Router**    | 7.13.1    | Định tuyến ứng dụng     |
| **Axios**           | 1.13.6    | HTTP Client             |
| **Ant Design**      | 6.3.2     | UI Components Library   |
| **React Bootstrap** | 2.10.10   | Bootstrap Components    |
| **React Toastify**  | 11.0.5    | Thông báo/Toast         |
| **Dayjs**           | 1.11.20   | Xử lý thời gian         |     |
| **Google OAuth**    | 0.13.5    | Đăng nhập Google        |

---

## Cài Đặt & Setup

### Yêu Cầu Hệ Thống

- **Node.js** v16+ (khuyên dùng v18+)
- **npm** v7+ hoặc **yarn** v1.22+
- Backend API đang chạy tại `http://localhost:8000`

### Bước Cài Đặt Chi Tiết

#### 1. Clone Repository

```bash
git clone https://github.com/yourusername/food_ordering_system_fontend.git
cd food_ordering_system_fontend
```

#### 2. Cài Đặt Dependencies

```bash
npm install
```

#### 3. Tạo File Biến Môi Trường

Tạo file `.env` tại thư mục root:

```env
# API Configuration
VITE_API_URL=http://localhost:8000/api
VITE_IMG_URL=http://localhost:8080
```

#### 4. Khởi Chạy Development Server

```bash
npm run dev
```

Ứng dụng sẽ chạy tại: **http://localhost:5173**

---

## Hướng Dẫn Sử Dụng

### Tài Khoản Test

#### Admin

```
UserName: admin
Password: 1234
```

#### Customer

```
Email: user1 or user2
Password: 1234
```

#### Staff

```
Email: user3
Password: 1234
```

### Quy Trình Đặt Hàng (Customer)

1. Đăng nhập/Đăng ký tài khoản
2. Duyệt menu và chọn món ăn
3. Thêm vào giỏ hàng
4. Xem giỏ hàng và cập nhật số lượng
5. Nhập địa chỉ giao hàng
6. Chọn phương thức thanh toán
7. Xác nhận đơn hàng
8. Theo dõi trạng thái đơn hàng trong "Đơn hàng của tôi"
9. Yêu cầu hỗ trợ và hoàn tiền

### Quy Trình Xử Lý Đơn Hàng (Staff)

1. Đăng nhập tài khoản Staff
2. Xem danh sách đơn hàng chờ xử lý
3. Cập nhật trạng thái (Đang chuẩn bị → Đang giao → Hoàn thành)
4. Chat với khách hàng nếu cần

### Quy Trình Quản Lý (Admin)

1. Đăng nhập Admin Panel
2. Truy cập bảng điều khiển để xem thống kê
3. Quản lý menu: Thêm/Sửa/Xóa món ăn
4. Quản lý người dùng: Duyệt, kích hoạt, khóa tài khoản
5. Quản lý đơn hàng: Xem chi tiết, xuất báo cáo
6. Quản lý voucher: Tạo & quản lý khuyến mãi
7. Quản lý bàn ăn : Thêm bàn và tự tạo qr bàn
8. Xem các đơn hủy và hoàn đơn

---

## Xác Thực & Phân Quyền

### Phương Thức Xác Thực JWT (JSON Web Token)

- Đăng nhập bằng email/password
- Token được lưu trong `localStorage`
- Tự động gửi trong mỗi request (Authorization header)

### CORS Error

- Kiểm tra Backend CORS configuration
- Đảm bảo `VITE_API_URL` khớp với Backend

### Token Hết Hạn

- Ứng dụng tự động refresh token
- Nếu không thành công, user sẽ bị logout

## API Integration

### Cấu Hình Axios

File: [src/services/apiClient.js](src/services/apiClient.js)

```javascript
// Base URL được lấy từ .env
const API_URL = import.meta.env.VITE_API_URL;
```

---

## UI & Styling

### Responsive Design

Ứng dụng fully responsive cho:

- Mobile (< 576px)
- Tablet (576px - 992px)
- Desktop (> 992px)

---

## Triển Khai (Deployment)

### Vercel

1. **Push code lên GitHub**

   ```bash
   git push origin main
   ```

2. **Connect Vercel với GitHub**
   - Vào vercel.com
   - Import project từ GitHub
   - Cấu hình environment variables

3. **Environment Variables trên Vercel**

   ```
   VITE_API_URL=https://api.example.com/api
   ```

4. **Deploy**
   - Vercel tự động build & deploy khi push code
   - File cấu hình: [vercel.json](vercel.json)

### Docker (Tùy Chọn)

```bash
# Build Docker image
docker build -t food-ordering-frontend .

# Run container
docker run -p 5173:5173 food-ordering-frontend
```

---
