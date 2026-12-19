package vn.carenta;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import vn.carenta.entity.BookingStatus;
import vn.carenta.service.AccountService;
import vn.carenta.service.BookingService;
import vn.carenta.service.CarService;
import vn.carenta.service.PaymentService;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.LoginRequest;

import static org.assertj.core.api.Assertions.assertThat;

// Chạy riêng trên MySQL vừa nạp data.sql. Không tạo bảng hay nạp lại dữ liệu.
@SpringBootTest(properties = {"spring.jpa.hibernate.ddl-auto=none", "spring.sql.init.mode=never"})
@Transactional(readOnly = true)
class DemoDataIT {
    @Autowired AccountService accounts;
    @Autowired CarService cars;
    @Autowired BookingService bookings;
    @Autowired PaymentService payments;

    private AccountWrapper login(String email) {
        LoginRequest request = new LoginRequest();
        request.setEmail(email);
        request.setPassword("demo-carenta-2026");
        return accounts.authenticate(request);
    }

    @Test
    void demoHasOnePaidReviewedTripPerCar() {
        var minh = login("minh@example.com");
        var lan = login("lan@example.com");
        assertThat(minh.getName()).isEqualTo("Nguyễn Hoàng Minh");
        assertThat(lan.getName()).isEqualTo("Trần Ngọc Lan");
        var fleet = cars.listMyCars(minh.getId());
        assertThat(fleet).hasSize(15).allSatisfy(car -> {
            assertThat(car.getAmenities()).hasSize(5);
            assertThat(car.getReviewCount()).isOne();
        });
        assertThat(fleet).extracting(car -> car.getLicensePlate()).doesNotContainNull().doesNotHaveDuplicates();
        var trips = bookings.listMyBookings(lan.getId());
        assertThat(trips).extracting(trip -> trip.getCarId())
                .containsExactlyInAnyOrderElementsOf(fleet.stream().map(car -> car.getId()).toList());
        for (var trip : trips) {
            assertThat(trip.getStatus()).isEqualTo(BookingStatus.COMPLETED);
            var bill = payments.history(lan.getId(), trip.getId());
            assertThat(bill.getTransactions()).hasSize(1);
            assertThat(bill.getPaid()).isEqualByComparingTo(trip.getTotalPrice());
        }
    }
}
