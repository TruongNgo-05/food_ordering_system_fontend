# Kiểm thử giao diện với API giả lập

Các fixture chỉ dùng trong kiểm thử, không được import vào ứng dụng chính.

Runner mở Vite tạm thời, chạy trên Chromium ở 320px, 390px và 1440px, kiểm tra 404, nút nổi, bộ lọc, popup khoảng ngày, địa chỉ, vòng số người và sơ đồ bàn. Toàn bộ API dữ liệu được giả lập, không tạo đơn hay chuyển tiền thật.

Nếu muốn chạy lại, cài Playwright vào môi trường phát triển, tải Chromium rồi chạy:

```shell
npm install --no-save playwright
npx playwright install chromium
node tests/ui/run.mjs
```

Kết quả ảnh nằm trong `test-results/ui`. Runner dùng cổng 5173 nên hãy dừng Vite đang chạy trước khi kiểm thử.


Kiểm tra các bổ sung banner/địa chỉ/bộ lọc staff-admin/logo/mã bàn:

```shell
node tests/ui/run-updates.mjs
```

Runner mới có 28 kiểm tra ở mỗi độ rộng (320, 390, 1440), tổng 84 kiểm tra. Có thể chạy riêng một độ rộng bằng biến môi trường `UI_WIDTHS`, ví dụ trong PowerShell:

```powershell
$env:UI_WIDTHS="390"
node tests/ui/run-updates.mjs
Remove-Item Env:UI_WIDTHS
```

Cộng với 62 kiểm tra hồi quy trong `run.mjs`, tổng là 146 kiểm tra giao diện. Các API backend và địa giới trong bài kiểm tra đều được giả lập, không tạo dữ liệu thật.


Điều chỉnh mã bàn hiện tại chỉ điền mẫu ở frontend, sử dụng API danh sách cũ. Kiểm tra riêng form này trong PowerShell:

```powershell
$env:TABLE_ONLY="1"
node tests/ui/run-updates.mjs
Remove-Item Env:TABLE_ONLY
```

Có 9 kiểm tra riêng (mã điền sẵn, sửa mã rồi gửi API cũ, không lỗi JavaScript ở 320/390/1440px).


Kiểm tra căn giữa tìm kiếm khách hàng và bộ lọc mobile admin:

```shell
node tests/ui/run-search-filters.mjs
```

36 kiểm tra ở 320/390/1440px; dùng API giả lập. Kiểm tra cả vị trí biểu tượng/chữ, chiều cao input bên trong, tìm mã đơn, lọc món theo danh mục, trạng thái hoàn tiền và kích thước thật của từng ô lọc trong màn hình. Có thể dùng `UI_WIDTHS` để chạy riêng một độ rộng.
