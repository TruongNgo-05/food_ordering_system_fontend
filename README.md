# Nhà Hàng NQT — Frontend

Frontend của ứng dụng đặt món và quản lý nhà hàng, xây dựng bằng React 19 và Vite 7. Ứng dụng có các giao diện dành cho khách hàng, nhân viên và quản trị viên; dữ liệu nghiệp vụ được lấy từ backend qua REST API.

## Công nghệ

- React 19, React Router 7
- Vite 7
- Ant Design, React Bootstrap và Bootstrap
- Axios
- Vitest, Testing Library và ESLint

## Yêu cầu

- Node.js 22.12 trở lên
- npm
- Backend đang chạy nếu muốn sử dụng chức năng cần dữ liệu từ máy chủ

## Cài đặt và chạy local

Clone repository rồi mở terminal tại thư mục frontend:

```bash
git clone <URL_REPOSITORY>
cd <THU_MUC_FRONTEND>
npm ci
npm run dev
```

Mở URL được Vite hiển thị trong terminal (mặc định là `http://localhost:5173`).

### Cấu hình kết nối backend

Frontend mặc định gọi API tại `http://localhost:8080/api`. Nếu backend chạy ở địa chỉ khác, tạo file `.env.local` tại thư mục gốc của frontend:

```dotenv
VITE_API_URL=http://localhost:8080/api
VITE_IMG_URL=http://localhost:8080
```

- `VITE_API_URL`: địa chỉ gốc của REST API.
- `VITE_IMG_URL`: địa chỉ backend dùng để tải hình ảnh/tài nguyên. Có thể bỏ nếu không cần cấu hình riêng.

Sau khi thay đổi biến môi trường, khởi động lại máy chủ Vite. Không commit file `.env` hoặc `.env.local`. Các biến có tiền tố `VITE_` được đóng gói vào mã frontend và có thể được người dùng xem; không đặt mật khẩu, khóa bí mật hoặc thông tin nhạy cảm vào đây.

## Kiểm tra và build

```bash
npm run lint      # Kiểm tra ESLint
npm test          # Chạy unit tests
npm run build     # Build production vào thư mục dist/
npm run preview   # Chạy thử bản build production
```

## Đưa mã nguồn lên GitHub

Nếu repository Git đã được tạo và cấu hình remote:

```bash
git add .
git commit -m "Update frontend README"
git push
```

Nếu chưa cấu hình remote, thêm URL repository của bạn trước khi push:

```bash
git remote add origin <URL_REPOSITORY>
git push -u origin main
```

Thay `main` bằng tên branch đang sử dụng nếu cần. Không đưa `node_modules/`, `dist/` hoặc file môi trường `.env*` lên Git; các mục này đã được loại trừ trong `.gitignore`.

## Deploy lên Vercel

1. Đẩy repository lên GitHub rồi import repository đó vào Vercel.
2. Chọn framework **Vite**. Nếu repository này là thư mục gốc của repository, dùng các cấu hình:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm ci`
3. Trong **Project Settings → Environment Variables**, khai báo `VITE_API_URL` và `VITE_IMG_URL` với địa chỉ backend production.
4. Deploy lại sau khi thay đổi biến môi trường.

`vercel.json` đã cấu hình chuyển các đường dẫn về `index.html` để hỗ trợ điều hướng của ứng dụng React. Backend production cần cho phép frontend truy cập API và cấu hình CORS/cookie phù hợp nếu dùng đăng nhập bằng cookie.

## Cấu trúc thư mục

```text
src/
├── components/   # Thành phần giao diện dùng chung và theo vai trò
├── context/      # Trạng thái đăng nhập và dữ liệu dùng chung
├── layouts/      # Bố cục khách hàng, nhân viên và quản trị
├── pages/        # Các trang theo nghiệp vụ
├── routers/      # Bảo vệ và điều hướng route
├── services/     # Tích hợp API backend
├── styles/       # CSS toàn ứng dụng
└── utils/        # Hàm tiện ích
```

Các route chính được khai báo trong `src/App.jsx`; cấu hình gọi API nằm trong `src/services/apiClient.js`.
