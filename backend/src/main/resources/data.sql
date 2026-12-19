-- Chỉ nạp trên database mới hoặc khi còn đúng chiếc Vios mặc định của bản cũ.
-- Tài khoản đã đăng ký được giữ nguyên, kể cả nếu trùng email mẫu.
START TRANSACTION;

SET @old_vios = (
    SELECT COUNT(*) = 1 FROM cars
    WHERE id = 1 AND brand = 'Toyota' AND model = 'Vios' AND price_per_day = 800000
      AND owner_id IS NULL AND license_plate IS NULL AND listed = 1 AND deleted = 0
      AND city IS NULL AND pickup_area IS NULL AND cover_image_url IS NULL
      AND description IS NULL AND rental_terms IS NULL AND model_year IS NULL
      AND vehicle_type IS NULL AND seats IS NULL AND transmission IS NULL AND fuel IS NULL
);

SET @seed = (
    (NOT EXISTS (SELECT 1 FROM cars) OR (@old_vios AND (SELECT COUNT(*) FROM cars) = 1))
    AND NOT EXISTS (SELECT 1 FROM accounts WHERE email IN ('minh@example.com', 'lan@example.com'))
    AND NOT EXISTS (SELECT 1 FROM bookings)
    AND NOT EXISTS (SELECT 1 FROM car_amenities)
    AND NOT EXISTS (SELECT 1 FROM car_photos)
);

-- Hai mật khẩu mẫu được băm riêng bằng PasswordEncoder của ứng dụng.
INSERT INTO accounts (name, email, password_hash)
SELECT 'Nguyễn Hoàng Minh', 'minh@example.com',
       'c58396fe3e5ba53353b1fad00905a048652ecaba568c61bf46974efca0aaa4db4bf91e4baa06a75e43fe8b89f71d1ee6'
WHERE @seed;

INSERT INTO accounts (name, email, password_hash)
SELECT 'Trần Ngọc Lan', 'lan@example.com',
       '254783052d9251859056c538ff6a49bde4602a73bc721e4fd3e034b78e70f48c44edcb2748a38d67c5550791f5b93b04'
WHERE @seed;

SET @minh = (SELECT id FROM accounts WHERE @seed AND email = 'minh@example.com');
SET @lan = (SELECT id FROM accounts WHERE @seed AND email = 'lan@example.com');

-- Dùng lại xe số 1 nếu đang nâng cấp từ bản chỉ có Vios.
INSERT INTO cars (id, brand, model, price_per_day, listed, deleted)
SELECT 1, 'Toyota', 'Vios', 650000, true, false
WHERE @seed AND NOT @old_vios;

UPDATE cars
SET owner_id = @minh, price_per_day = 650000, model_year = 2022, vehicle_type = 'Sedan',
    seats = 5, pickup_area = 'Quận 3', city = 'TP. Hồ Chí Minh', fuel = 'Xăng'
WHERE @seed AND id = 1;

INSERT INTO cars (id, owner_id, brand, model, model_year, vehicle_type, seats, price_per_day,
                  pickup_area, city, fuel, listed, deleted)
SELECT f.id, @minh, f.brand, f.model, f.model_year, f.vehicle_type, f.seats, f.price_per_day,
       f.pickup_area, f.city, f.fuel, true, false
FROM (VALUES
    ROW(2, 'MG', 'ZS', 2023, 'Crossover', 5, 820000, 'Long Biên', 'Hà Nội', 'Xăng'),
    ROW(3, 'Honda', 'City', 2021, 'Sedan', 5, 750000, 'Thanh Khê', 'Đà Nẵng', 'Xăng'),
    ROW(4, 'VinFast', 'VF 8', 2024, 'SUV', 5, 1200000, 'Hoàn Kiếm', 'Hà Nội', 'Điện'),
    ROW(5, 'Toyota', 'Rush', 2020, 'MPV', 7, 980000, 'Tân Bình', 'TP. Hồ Chí Minh', 'Xăng'),
    ROW(6, 'Nissan', 'GT-R', 2021, 'Coupe', 4, 3900000, 'Thủ Đức', 'TP. Hồ Chí Minh', 'Xăng'),
    ROW(7, 'Honda', 'CR-V', 2023, 'SUV', 7, 1150000, 'Sơn Trà', 'Đà Nẵng', 'Hybrid'),
    ROW(8, 'VinFast', 'VF 6', 2025, 'Crossover', 5, 850000, 'Cầu Giấy', 'Hà Nội', 'Điện'),
    ROW(9, 'Mazda', '3', 2024, 'Sedan', 5, 900000, 'Bình Thạnh', 'TP. Hồ Chí Minh', 'Xăng'),
    ROW(10, 'Porsche', '718 Cayman', 2023, 'Coupe', 2, 4900000, 'Quận 7', 'TP. Hồ Chí Minh', 'Xăng'),
    ROW(11, 'Range Rover', 'Evoque', 2018, 'SUV', 5, 2800000, 'Hải Châu', 'Đà Nẵng', 'Xăng'),
    ROW(12, 'BMW', 'X5', 2025, 'SUV', 7, 3200000, 'Ba Đình', 'Hà Nội', 'Hybrid'),
    ROW(13, 'Land Rover', 'Defender', 2024, 'SUV', 5, 3500000, 'Thảo Điền', 'TP. Hồ Chí Minh', 'Dầu diesel'),
    ROW(14, 'Lamborghini', 'Huracán', 2022, 'Coupe', 2, 9200000, 'Tây Hồ', 'Hà Nội', 'Xăng'),
    ROW(15, 'Ferrari', '488 GTB', 2019, 'Coupe', 2, 8500000, 'Quận 1', 'TP. Hồ Chí Minh', 'Xăng')
) AS f(id, brand, model, model_year, vehicle_type, seats, price_per_day, pickup_area, city, fuel)
WHERE @seed;

UPDATE cars
SET license_plate = CONCAT('51K', 60999 + id),
    transmission = IF(id IN (1, 3), 'Số sàn', 'Số tự động'),
    description = CONCAT(brand, ' ', model, ' đời ', model_year, ', ', seats,
                         ' chỗ. Xe được bảo dưỡng định kỳ. Nhận xe tại ', pickup_area, ', ', city, '.'),
    rental_terms = 'Mang theo giấy phép lái xe còn hạn. Giữ vệ sinh, không hút thuốc trong xe và trả xe đúng giờ.'
WHERE @seed AND owner_id = @minh;

INSERT INTO car_amenities (car_id, amenity_order, amenity)
SELECT c.id, a.position_no, a.amenity
FROM cars c CROSS JOIN (VALUES
    ROW(0, 'Bluetooth'), ROW(1, 'Camera lùi'), ROW(2, 'Định vị GPS'),
    ROW(3, 'Cổng USB'), ROW(4, 'Cảm biến va chạm')
) AS a(position_no, amenity)
WHERE @seed AND c.owner_id = @minh;

-- Mỗi xe có một chuyến đã hoàn thành, trả đủ tiền và được Lan đánh giá.
INSERT INTO bookings (car_id, renter_id, status, pickup_at, return_at, rental_days, price_per_day,
                      total_price, started_at, returned_at, completed_at)
SELECT id, @lan, 'COMPLETED', start_time, end_time, 1, price_per_day,
       price_per_day, start_time, end_time, end_time
FROM (
    SELECT id, price_per_day,
           CURRENT_DATE - INTERVAL (id + 1) DAY AS start_time,
           CURRENT_DATE - INTERVAL id DAY AS end_time
    FROM cars WHERE @seed AND owner_id = @minh
) AS trips;

INSERT INTO payments (booking_id, amount, created_at, kind)
SELECT id, total_price, pickup_at, 'PAYMENT'
FROM bookings WHERE @seed AND renter_id = @lan;

INSERT INTO reviews (booking_id, car_rating, owner_rating, comment, created_at)
SELECT id, IF(car_id % 4 = 0, 4, 5), 5, 'Xe sạch, bàn giao đúng hẹn.', return_at
FROM bookings WHERE @seed AND renter_id = @lan;

COMMIT;
