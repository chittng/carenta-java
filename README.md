# Carenta

Đồ án web cho thuê ô tô tự lái, sử dụng Next.js, Spring Boot (Java 21) và MySQL.

## Chạy dự án

Cài Docker Compose, Node.js và pnpm. Từ thư mục gốc, chạy lần lượt các lệnh sau.

```sh
docker compose up -d
pnpm --dir frontend install --frozen-lockfile
pnpm --dir frontend dev
```

Mở [Carenta](http://localhost:3000). Nếu chưa thấy xe, kiểm tra [API danh sách xe](http://localhost:8080/api/cars) hoặc xem log bằng `docker compose logs -f backend`.

## Dữ liệu demo

Với MySQL mới, hệ thống tự nạp 15 xe và 15 chuyến đã hoàn thành, mỗi chuyến có thanh toán và đánh giá. Hai tài khoản mẫu dùng chung mật khẩu `demo-carenta-2026`.

| Vai trò | Email |
|---|---|
| Chủ xe | `minh@example.com` |
| Người thuê | `lan@example.com` |

Để thử đặt xe, đăng nhập bằng tài khoản Lan ở cửa sổ thường và Minh ở cửa sổ riêng tư. Lan gửi yêu cầu thuê, Minh duyệt đơn, rồi Lan thanh toán giả lập. Đến giờ nhận, Minh giao xe. Sau khi Lan trả xe, Minh xác nhận hoàn thành để Lan đánh giá.

Để bỏ qua dữ liệu mẫu, đặt `SPRING_SQL_INIT_MODE=never` trong file `.env` ở thư mục gốc trước lần chạy đầu tiên.

## Quản lý người dùng

Hai tài khoản mẫu đều là thành viên. Để cấp quyền admin, đăng ký tài khoản rồi mở MySQL bằng `docker compose exec db mysql -u carenta -p carenta`. Mật khẩu mặc định là `carenta_dev`.

Thay email bên dưới bằng email đã đăng ký rồi chạy lệnh trong MySQL.

```sql
UPDATE accounts SET is_admin = 1 WHERE email = 'ban@example.com';
```

Mở [Trang quản trị](http://localhost:3000/admin) để xem thống kê, quản lý người dùng, xe, đơn thuê, thanh toán và đánh giá. Xe mới đăng hoặc vừa sửa cần admin duyệt trước khi công khai.

## Kiểm thử và tài liệu

Chạy `docker compose run --rm test` để kiểm thử backend. JaCoCo yêu cầu độ phủ tối thiểu 80% cho từng lớp trong `service.impl`, `dao.impl` và `rest.impl`.

[API backend](backend/README.md) · [Coverage và SonarQube](backend/README.md#kiểm-thử-và-coverage) · [Bộ request Bruno](bruno/) · [Nguồn ảnh](frontend/ASSETS.md)
