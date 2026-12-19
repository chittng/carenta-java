package vn.carenta.rest.impl;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.rest.BookingRest;
import vn.carenta.service.BookingService;
import vn.carenta.wrapper.BookingDecisionRequest;
import vn.carenta.wrapper.BookingWrapper;
import vn.carenta.wrapper.CreateBookingRequest;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingRestImpl implements BookingRest {
    private final BookingService bookingService;

    public BookingRestImpl(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Override
    public ResponseEntity<List<BookingWrapper>> listReceived(Long accountId) {
        return ResponseEntity.ok(bookingService.listReceived(accountId));
    }

    @Override
    public ResponseEntity<List<BookingWrapper>> listMyBookings(Long accountId) {
        return ResponseEntity.ok(bookingService.listMyBookings(accountId));
    }

    @Override
    public ResponseEntity<BookingWrapper> create(Long accountId, CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(accountId, request));
    }

    @Override
    public ResponseEntity<BookingWrapper> decide(Long accountId, Long id, BookingDecisionRequest request) {
        return ResponseEntity.ok(bookingService.decide(accountId, id, request.getStatus()));
    }

    @Override
    public ResponseEntity<BookingWrapper> cancel(Long accountId, Long id) {
        return ResponseEntity.ok(bookingService.cancel(accountId, id));
    }

    @Override
    public ResponseEntity<BookingWrapper> detail(Long accountId, Long id) {
        return ResponseEntity.ok(bookingService.detail(accountId, id));
    }

    @Override
    public ResponseEntity<BookingWrapper> start(Long accountId, Long id) {
        return ResponseEntity.ok(bookingService.start(accountId, id));
    }

    @Override
    public ResponseEntity<BookingWrapper> returnCar(Long accountId, Long id) {
        return ResponseEntity.ok(bookingService.returnCar(accountId, id));
    }

    @Override
    public ResponseEntity<BookingWrapper> complete(Long accountId, Long id) {
        return ResponseEntity.ok(bookingService.complete(accountId, id));
    }
}
