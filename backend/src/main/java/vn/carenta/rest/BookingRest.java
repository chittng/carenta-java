package vn.carenta.rest;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.SessionAttribute;
import vn.carenta.wrapper.BookingDecisionRequest;
import vn.carenta.wrapper.BookingWrapper;
import vn.carenta.wrapper.CreateBookingRequest;

import java.util.List;

public interface BookingRest {

    @GetMapping("/received")
    ResponseEntity<List<BookingWrapper>> listReceived(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @GetMapping("/mine")
    ResponseEntity<List<BookingWrapper>> listMyBookings(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PostMapping
    ResponseEntity<BookingWrapper> create(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @Valid @RequestBody CreateBookingRequest request);

    @PatchMapping("/{id}/status")
    ResponseEntity<BookingWrapper> decide(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody BookingDecisionRequest request);

    @PatchMapping("/{id}/cancel")
    ResponseEntity<BookingWrapper> cancel(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @GetMapping("/{id}")
    ResponseEntity<BookingWrapper> detail(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @PatchMapping("/{id}/start")
    ResponseEntity<BookingWrapper> start(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @PatchMapping("/{id}/return")
    ResponseEntity<BookingWrapper> returnCar(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @PatchMapping("/{id}/complete")
    ResponseEntity<BookingWrapper> complete(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);
}
