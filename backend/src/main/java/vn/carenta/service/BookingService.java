package vn.carenta.service;

import vn.carenta.entity.BookingStatus;
import vn.carenta.wrapper.BookingWrapper;
import vn.carenta.wrapper.CreateBookingRequest;

import java.util.List;

public interface BookingService {

    List<BookingWrapper> listReceived(Long accountId);

    List<BookingWrapper> listMyBookings(Long accountId);

    BookingWrapper create(Long accountId, CreateBookingRequest request);

    BookingWrapper decide(Long accountId, Long bookingId, BookingStatus status);

    BookingWrapper cancel(Long accountId, Long bookingId);

    BookingWrapper detail(Long accountId, Long bookingId);

    BookingWrapper start(Long accountId, Long id);

    BookingWrapper returnCar(Long accountId, Long id);

    BookingWrapper complete(Long accountId, Long id);
}
