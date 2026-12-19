package vn.carenta.service.impl;

import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.dao.IBookingDao;
import vn.carenta.entity.Booking;
import vn.carenta.service.AccountService;

import static org.springframework.http.HttpStatus.*;

@Component
class BookingAccess {
    private final AccountService accounts;
    private final IBookingDao bookings;

    public BookingAccess(AccountService accounts, IBookingDao bookings) {
        this.accounts = accounts;
        this.bookings = bookings;
    }

    public Booking participant(Long accountId, Long id) {
        accounts.requireCurrentAccount(accountId);
        Booking booking = bookings.getByPk(id);
        if (booking == null) throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy đơn thuê");
        if (!booking.getRenter().getId().equals(accountId) && !booking.getCar().isOwnedBy(accountId)) {
            throw new ResponseStatusException(FORBIDDEN);
        }
        return booking;
    }

    public Booking renter(Long accountId, Long id) {
        Booking booking = participant(accountId, id);
        if (!booking.getRenter().getId().equals(accountId)) throw new ResponseStatusException(FORBIDDEN);
        return booking;
    }

    public Booking owner(Long accountId, Long id) {
        Booking booking = participant(accountId, id);
        if (!booking.getCar().isOwnedBy(accountId)) throw new ResponseStatusException(FORBIDDEN);
        return booking;
    }
}
