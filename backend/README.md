# Backend Carenta

Backend dùng Java 21, Spring Boot, JPA và MySQL. Xem [cách chạy](../README.md) ở thư mục gốc. Các đường dẫn dưới đây có tiền tố `http://localhost:8080/api`. Khi thử bằng Bruno hoặc curl, giữ cookie `JSESSIONID` sau khi đăng nhập.

## Dữ liệu mẫu

Khi khởi động, Hibernate tạo hoặc cập nhật bảng rồi Spring Boot chạy [data.sql](src/main/resources/data.sql). Biến `@seed` trong SQL quyết định có nạp cả bộ dữ liệu hay bỏ qua. Xem [tài khoản mẫu và cách tắt tự động nạp](../README.md#dữ-liệu-demo).

## Đọc code

Mở [vn/carenta](src/main/java/vn/carenta). Mỗi tầng có một interface khai báo các phương thức và một lớp `Impl` cài đặt chúng. Ví dụ với chức năng quản lý xe, có thể mở từng cặp sau.

| Tầng | Interface | Lớp cài đặt | Nhiệm vụ |
|---|---|---|---|
| REST | [CarRest](src/main/java/vn/carenta/rest/CarRest.java) | [CarRestImpl](src/main/java/vn/carenta/rest/impl/CarRestImpl.java) | Nhận yêu cầu HTTP và trả kết quả |
| Service | [CarService](src/main/java/vn/carenta/service/CarService.java) | [CarServiceImpl](src/main/java/vn/carenta/service/impl/CarServiceImpl.java) | Kiểm tra quyền, lịch thuê và quy tắc nghiệp vụ |
| DAO | [ICarDao](src/main/java/vn/carenta/dao/ICarDao.java) | [CarDaoImpl](src/main/java/vn/carenta/dao/impl/CarDaoImpl.java) | Đọc và ghi dữ liệu xe |

### Lần theo yêu cầu xem xe

1. Với `GET /api/cars/1`, Spring ghép `@RequestMapping("/api/cars")` trên `CarRestImpl` và `@GetMapping("/{id}")` trên `CarRest`. Phương thức `getById` nhận mã xe và mã tài khoản trong session nếu có.
2. Constructor của `CarRestImpl` nhận tham số kiểu `CarService`. Spring tìm lớp có `@Service` triển khai interface này và truyền đối tượng `CarServiceImpl` vào constructor.
3. `CarServiceImpl` gọi `carDao.getByPk(1L)`. Phương thức này được khai báo trong [IGenericDao](src/main/java/vn/carenta/hibernateDao/IGenericDao.java) và cài đặt trong [HibernateGenericDao](src/main/java/vn/carenta/hibernateDao/HibernateGenericDao.java). `CarDaoImpl` kế thừa lớp đó với kiểu khóa `Long` và kiểu entity [Car](src/main/java/vn/carenta/entity/Car.java). Các truy vấn riêng như `findByOwnerId` nằm trong `CarDaoImpl`.
4. Service kiểm tra quyền xem, lấy điểm đánh giá rồi gọi [CarConverter](src/main/java/vn/carenta/converter/CarConverter.java) để tạo [CarWrapper](src/main/java/vn/carenta/wrapper/CarWrapper.java). Chỉ chủ xe thấy biển số. Spring chuyển wrapper thành JSON.

### Khi sửa dữ liệu

Với `PUT /api/cars/{id}`, Spring nhận JSON qua [CarDetailsRequest](src/main/java/vn/carenta/wrapper/CarDetailsRequest.java). Service kiểm tra chủ xe, gọi `CarConverter.updateEntity` để cập nhật thông tin rồi gọi `carDao.update`. Các thao tác trong một phương thức service sử dụng chung giao dịch nhờ `@Transactional`. Khi chủ xe xóa tin, service đánh dấu xe đã xóa để giữ lịch sử thuê.

Các lớp trong `wrapper` có thuộc tính riêng tư và getter/setter. `converter` chuyển đổi dữ liệu giữa entity và wrapper. [QueryObject](src/main/java/vn/carenta/hibernateDao/QueryObject.java) giữ thông tin phân trang cho [ReviewDaoImpl](src/main/java/vn/carenta/dao/impl/ReviewDaoImpl.java). Tổng số lượt và điểm trung bình được tính trên tất cả đánh giá, còn danh sách chỉ chứa trang được yêu cầu.

## Tài khoản

| API | Thao tác |
|---|---|
| `POST /auth/register` | Đăng ký bằng `name`, `email`, `password` dài 8–128 ký tự |
| `POST /auth/login` | Đăng nhập bằng email và mật khẩu |
| `GET /auth/me` | Lấy thông tin tài khoản hiện tại |
| `PUT /auth/me` | Lưu hồ sơ gồm `name`, `phone`, `city`, `bio`, `avatarUrl` |
| `POST /auth/change-password` | Gửi `currentPassword`, `newPassword` rồi đăng nhập lại trên thiết bị này |
| `POST /auth/logout` | Kết thúc phiên hiện tại |

Ví dụ cập nhật hồ sơ bằng `PUT /auth/me` sau khi đăng nhập.

```json
{"name":"Minh","phone":"0901234567","city":"Hà Nội","bio":"","avatarUrl":null}
```

Số điện thoại lưu ngay dưới dạng `+84901234567`. Gửi chuỗi rỗng để xóa số. Bỏ trường `phone` để giữ số cũ. Mỗi số chỉ gắn với một tài khoản. Đây là thông tin liên hệ do người dùng tự nhập. Khi lưu, gửi cả các trường hồ sơ khác muốn giữ.

## Quản trị

Xem [cách cấp quyền admin đầu tiên](../README.md#quản-lý-người-dùng). Mỗi yêu cầu đều lấy ID từ session và kiểm tra `accounts.is_admin` trong database. Thiếu phiên trả `401`, tài khoản thường nhận `403`. API đăng ký và sửa hồ sơ cá nhân không cho phép đặt quyền.

| API | Thao tác |
|---|---|
| `GET /admin/users` | Liệt kê tài khoản theo ID giảm dần, kèm `admin` và `locked` |
| `PUT /admin/users/{id}` | Sửa `name`, `city`, `phone`. Gửi chuỗi rỗng để xóa số điện thoại |
| `PATCH /admin/users/{id}/role` | Gửi `{"admin":true}` để cấp quyền hoặc `{"admin":false}` để thu hồi. Tự đổi quyền trả `409` |
| `PATCH /admin/users/{id}/lock` | Gửi `{"locked":true}` để khóa hoặc `{"locked":false}` để mở khóa |
| `GET /admin/cars` | Xem cả tin chờ duyệt và tin ẩn, kèm biển số và thông tin chủ xe |
| `PATCH /admin/cars/{id}/approve`, `PATCH /admin/cars/{id}/hide` | Duyệt tin hoặc ẩn tin. Các đơn hiện tại vẫn được giữ |
| `GET /admin/bookings` | Xem đơn thuê của tất cả tài khoản |
| `PATCH /admin/bookings/{id}/cancel` | Hủy đơn `PENDING` hoặc `APPROVED`, ghi nhận `cancelledByAdmin` và hoàn tiền đã thu. Gửi lại lệnh hủy không tạo thêm giao dịch |
| `GET /admin/payments` | Tra cứu tiền cọc, thanh toán và hoàn tiền kèm `bookingId` |
| `GET /admin/reviews`, `DELETE /admin/reviews/{id}` | Liệt kê và xóa mềm đánh giá. Bỏ đánh giá đã xóa khi tính điểm xe, giữ giới hạn một đánh giá mỗi đơn |

Tài khoản có `is_locked = 1` nhận `403` khi đăng nhập hoặc dùng API yêu cầu đăng nhập. Các tin xe của tài khoản này tạm ẩn. Không thể khóa admin, người đang thuê hoặc chủ xe có chuyến đang chạy hay đang chờ xác nhận trả xe. Mở khóa trước khi cấp quyền admin.

## Xe và ảnh

| API | Thao tác |
|---|---|
| `GET /cars` | Danh sách xe công khai. Có thể lọc theo `brand`, `maxPrice` và cặp `pickupAt`, `returnAt` |
| `GET /cars/{id}`, `GET /cars/mine` | Chi tiết xe và danh sách xe của tôi |
| `GET /cars/{id}/availability` | Kiểm tra lịch trống bằng giờ nhận và trả |
| `POST /cars`, `PUT /cars/{id}` | Đăng hoặc sửa xe. Cần `brand`, `model`, `pricePerDay`. Có thể thêm `profile`, `licensePlate`, `amenities` |
| `PATCH /cars/{id}/visibility` | Gửi `{"listed":false}` để ẩn xe, `true` để đăng lại |
| `DELETE /cars/{id}` | Xóa mềm khi không còn đơn mở, giữ lịch sử thuê |
| `POST /images` | Gửi trường `file` dạng multipart. Dùng `url` nhận được cho avatar hoặc ảnh xe |
| `GET /images/{id}` | Đọc ảnh công khai |

Trường `moderation` của xe mới là `PENDING`. Xe đã duyệt (`APPROVED`) trở lại `PENDING` khi chủ xe sửa tin. Trạng thái `HIDDEN` do admin đặt chỉ được gỡ khi admin duyệt lại. Chủ xe chỉ có thể bật hiển thị tin đã duyệt. Xe cũ và dữ liệu mẫu mặc định là `APPROVED`.

Ảnh PNG hoặc JPEG tối đa 5 MB. Hệ thống lưu tệp gốc gồm cả metadata. Chỉ dùng ảnh mẫu. Các bộ lọc khác và phân trang danh sách xe nằm ở giao diện.

## Đặt xe

1. Người thuê gửi `POST /bookings` với `carId`, `pickupAt`, `returnAt` và `note` tùy chọn. Dùng giờ Việt Nam dạng `YYYY-MM-DDTHH:mm`. Tiền thuê tính theo mỗi 24 giờ, làm tròn lên.
2. Chủ xe gửi `PATCH /bookings/{id}/status` với `{"status":"APPROVED"}` hoặc `{"status":"REJECTED"}`. Đơn chờ duyệt chưa giữ lịch.
3. Người thuê gọi `POST /bookings/{id}/payments` với `{"kind":"DEPOSIT"}` để cọc 30% hoặc `{"kind":"PAYMENT"}` để trả hết phần còn thiếu. Chỉ ghi giao dịch mẫu trong MySQL.
4. Sau khi nhận đủ tiền và đến giờ nhận xe, chủ xe gọi `PATCH /bookings/{id}/start`.
5. Người thuê gọi `PATCH /bookings/{id}/return`, chủ xe xác nhận bằng `PATCH /bookings/{id}/complete`.
6. Người thuê đánh giá một lần bằng `POST /bookings/{id}/review` với `carRating`, `ownerRating` từ 1 đến 5 và `comment` tùy chọn.

Hai bên xem đơn tại `GET /bookings/mine` hoặc `GET /bookings/received`. Dùng `GET /bookings/{id}` để xem chi tiết và `GET /bookings/{id}/payments` để xem số tiền đã thu, còn thiếu và đã hoàn. Hủy đơn hợp lệ bằng `PATCH /bookings/{id}/cancel` sẽ hoàn lại tiền mẫu đã thu.

Xem đánh giá tại `GET /cars/{id}/reviews` và `GET /owners/{id}/reviews`. Cả hai nhận `page` và `size`.

Bản thực hành kiểm tra lịch trùng khi tạo và duyệt đơn. Khi hai người thao tác đồng thời, hai đơn trùng giờ vẫn có thể cùng được duyệt. Khi demo, thực hiện lần lượt từng bước.

## Kiểm thử và coverage

Chạy từ thư mục chứa `compose.yaml`. Lệnh này dùng Java 21 và Maven trong Docker, chạy độc lập với backend, MySQL và SonarQube.

```sh
docker compose run --rm test
```

Nếu máy đã có JDK 21 và Maven, có thể chạy `mvn clean verify` trong thư mục `backend`. Mở `backend/target/site/jacoco/index.html` để xem báo cáo theo package, class và phương thức.

Các [test Java](src/test/java/vn/carenta) dùng JUnit và MockMvc để gửi yêu cầu qua REST, chạy service thật và truy vấn DAO trên H2 trong bộ nhớ. Mỗi test tạo dữ liệu riêng và Spring hoàn tác giao dịch sau khi chạy. [AdminApiTest](src/test/java/vn/carenta/AdminApiTest.java) kiểm tra phân quyền, khóa tài khoản, duyệt xe, hủy đơn có cọc và xóa đánh giá. [PaymentApiTest](src/test/java/vn/carenta/PaymentApiTest.java) kiểm tra đặt cọc, trả phần còn thiếu và hoàn tiền. [ImageServiceImplTest](src/test/java/vn/carenta/service/impl/ImageServiceImplTest.java) dùng Mockito để giả lập lỗi đọc tệp.

Khi chạy `verify`, JaCoCo kiểm tra **từng lớp** trong `service.impl`, `dao.impl` và `rest.impl`, kể cả `BookingAccess` và `RentalPeriod`. Maven báo lỗi nếu độ phủ dòng hoặc độ phủ nhánh dưới 80%. Lớp không có nhánh chỉ được xét theo dòng. Chạy `mvn test` riêng sẽ bỏ qua bước kiểm tra ngưỡng.

### Xem kết quả trên SonarQube

1. Chạy `docker compose up -d sonarqube` và chờ [SonarQube](http://localhost:9000) khởi động xong.
2. Khi cài mới trên máy khác, đăng nhập lần đầu bằng `admin` / `admin` rồi đổi mật khẩu. Tạo project local có key `carenta-backend`. Trong **My Account → Security**, tạo **Project Analysis Token** cho project đó. Ghi `SONAR_TOKEN=<token vừa tạo>` vào file `.env` cạnh `compose.yaml`. Giữ file này trên máy cá nhân. Bỏ qua bước này nếu máy đã có project và token.
3. Chạy lệnh sau để tạo báo cáo mới và gửi lên SonarQube local.

```sh
docker compose run --rm test mvn -B -ntp clean verify sonar:sonar
```

Mở [Carenta trên SonarQube](http://localhost:9000/dashboard?id=carenta-backend). Trong **Measures → Coverage**, xem **Overall Code** và mở từng thư mục `impl` để xem từng file. SonarQube tổng hợp độ phủ dòng và điều kiện nên số Coverage có thể khác từng cột của JaCoCo. Báo cáo bao gồm cả các package ngoài ba tầng này.

Dùng `docker compose stop sonarqube` khi xem xong. Dữ liệu SonarQube nằm trong volume Docker trên máy. Tránh dùng `docker compose down -v` vì lệnh đó có thể xóa cả dữ liệu MySQL.

### Kiểm tra riêng dữ liệu mẫu MySQL

Nếu muốn kiểm tra bộ demo vừa khởi tạo, chạy lệnh sau khi MySQL đã được backend nạp dữ liệu. [DemoDataIT](src/test/java/vn/carenta/DemoDataIT.java) chỉ đọc dữ liệu, kiểm tra hai tài khoản mẫu, 15 xe, thanh toán và đánh giá. Nếu đã thay đổi bộ mẫu thì kết quả có thể khác.

```sh
docker compose run --rm --no-deps backend mvn -B -ntp -Dtest=DemoDataIT test
```
