package vn.carenta.rest.impl;

import vn.carenta.rest.AdminRest;
import vn.carenta.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminRestImpl implements AdminRest {
    private final AdminService admin;

    public AdminRestImpl(AdminService admin) {
        this.admin = admin;
    }

    @Override
    public ResponseEntity<List<CarWrapper>> cars(Long accountId) {
        return ResponseEntity.ok(admin.cars(accountId));
    }

    @Override
    public ResponseEntity<Void> approveCar(Long accountId, Long id) {
        admin.moderateCar(accountId, id, true);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<Void> hideCar(Long accountId, Long id) {
        admin.moderateCar(accountId, id, false);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<List<BookingWrapper>> bookings(Long accountId) {
        return ResponseEntity.ok(admin.bookings(accountId));
    }

    @Override
    public ResponseEntity<Void> cancelBooking(Long accountId, Long id) {
        admin.cancelBooking(accountId, id);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<List<PaymentWrapper>> payments(Long accountId) {
        return ResponseEntity.ok(admin.payments(accountId));
    }

    @Override
    public ResponseEntity<List<ReviewWrapper>> reviews(Long accountId) {
        return ResponseEntity.ok(admin.reviews(accountId));
    }

    @Override
    public ResponseEntity<Void> deleteReview(Long accountId, Long id) {
        admin.deleteReview(accountId, id);
        return ResponseEntity.noContent().build();
    }
}
