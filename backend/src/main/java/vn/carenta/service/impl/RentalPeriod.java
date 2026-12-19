package vn.carenta.service.impl;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;

final class RentalPeriod {
    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");

    private RentalPeriod() {
    }

    static LocalDateTime now() { return LocalDateTime.now(VIETNAM); }

    static boolean hasStarted(LocalDateTime pickupAt) {
        return !pickupAt.isAfter(now());
    }

    static void validate(LocalDateTime pickupAt, LocalDateTime returnAt) {
        if (!isSupportedTime(pickupAt) || !isSupportedTime(returnAt)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ nhận và trả cần có năm 4 chữ số và chính xác đến phút");
        }
        if (hasStarted(pickupAt)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ nhận xe phải ở tương lai");
        }
        if (!returnAt.isAfter(pickupAt)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ trả xe phải sau giờ nhận");
        }
    }

    private static boolean isSupportedTime(LocalDateTime time) {
        return time != null && time.getYear() >= 1000 && time.getYear() <= 9999 && time.getSecond() == 0 && time.getNano() == 0;
    }
}
