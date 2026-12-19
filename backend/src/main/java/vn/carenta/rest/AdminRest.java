package vn.carenta.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.*;

import java.util.List;

public interface AdminRest {
    @GetMapping("/cars")
    ResponseEntity<List<CarWrapper>> cars(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PatchMapping("/cars/{id}/approve")
    ResponseEntity<Void> approveCar(
            @SessionAttribute(name = "accountId", required = false) Long accountId, @PathVariable Long id);

    @PatchMapping("/cars/{id}/hide")
    ResponseEntity<Void> hideCar(
            @SessionAttribute(name = "accountId", required = false) Long accountId, @PathVariable Long id);

    @GetMapping("/bookings")
    ResponseEntity<List<BookingWrapper>> bookings(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PatchMapping("/bookings/{id}/cancel")
    ResponseEntity<Void> cancelBooking(
            @SessionAttribute(name = "accountId", required = false) Long accountId, @PathVariable Long id);

    @GetMapping("/payments")
    ResponseEntity<List<PaymentWrapper>> payments(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @GetMapping("/reviews")
    ResponseEntity<List<ReviewWrapper>> reviews(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @DeleteMapping("/reviews/{id}")
    ResponseEntity<Void> deleteReview(
            @SessionAttribute(name = "accountId", required = false) Long accountId, @PathVariable Long id);
}
