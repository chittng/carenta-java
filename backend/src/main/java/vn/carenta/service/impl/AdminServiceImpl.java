package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.*;
import vn.carenta.dao.*;
import vn.carenta.entity.*;
import vn.carenta.service.AccountService;
import vn.carenta.service.AdminService;
import vn.carenta.service.PaymentService;
import vn.carenta.wrapper.*;

import java.util.ArrayList;
import java.util.List;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {
    private final AccountService accounts;
    private final ICarDao cars;
    private final IBookingDao bookings;
    private final IPaymentDao payments;
    private final IReviewDao reviews;
    private final PaymentService paymentService;
    private final CarConverter carConverter;
    private final BookingConverter bookingConverter;
    private final PaymentConverter paymentConverter;
    private final ReviewConverter reviewConverter;

    public AdminServiceImpl(AccountService accounts, ICarDao cars, IBookingDao bookings,
                            IPaymentDao payments, IReviewDao reviews, PaymentService paymentService,
                            CarConverter carConverter, BookingConverter bookingConverter,
                            PaymentConverter paymentConverter, ReviewConverter reviewConverter) {
        this.accounts = accounts;
        this.cars = cars;
        this.bookings = bookings;
        this.payments = payments;
        this.reviews = reviews;
        this.paymentService = paymentService;
        this.carConverter = carConverter;
        this.bookingConverter = bookingConverter;
        this.paymentConverter = paymentConverter;
        this.reviewConverter = reviewConverter;
    }

    @Override
    public List<CarWrapper> cars(Long adminId) {
        accounts.requireAdmin(adminId);
        List<CarWrapper> result = new ArrayList<>();
        for (Car car : cars.listForAdmin()) {
            CarWrapper item = carConverter.toWrapper(car, null, reviews.getCarSummary(car.getId()));
            item.setLicensePlate(car.getLicensePlate());
            if (car.getOwner() != null) {
                item.setOwnerName(car.getOwner().getName());
                item.setOwnerLocked(car.getOwner().isLocked());
            }
            result.add(item);
        }
        return result;
    }

    @Override
    public void moderateCar(Long adminId, Long id, boolean approve) {
        accounts.requireAdmin(adminId);
        Car car = cars.getByPk(id);
        if (car == null || car.isDeleted()) throw new ResponseStatusException(NOT_FOUND);
        car.setModeration(approve ? Car.Moderation.APPROVED : Car.Moderation.HIDDEN);
        cars.update(car);
    }

    @Override
    public List<BookingWrapper> bookings(Long adminId) {
        accounts.requireAdmin(adminId);
        return bookingConverter.toWrapperList(bookings.listForAdmin());
    }

    @Override
    public void cancelBooking(Long adminId, Long id) {
        accounts.requireAdmin(adminId);
        Booking booking = bookings.getByPk(id);
        if (booking == null) throw new ResponseStatusException(NOT_FOUND);
        if (booking.getStatus() == BookingStatus.CANCELLED) return;
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.APPROVED) {
            throw new ResponseStatusException(CONFLICT, "Chỉ có thể hủy đơn chờ duyệt hoặc đã duyệt chưa giao xe.");
        }
        paymentService.refundOnCancellation(booking);
        booking.cancelByAdmin(adminId);
        bookings.update(booking);
    }

    @Override
    public List<PaymentWrapper> payments(Long adminId) {
        accounts.requireAdmin(adminId);
        return paymentConverter.toWrapperList(payments.listForAdmin());
    }

    @Override
    public List<ReviewWrapper> reviews(Long adminId) {
        accounts.requireAdmin(adminId);
        return reviewConverter.toWrapperList(reviews.listForAdmin());
    }

    @Override
    public void deleteReview(Long adminId, Long id) {
        accounts.requireAdmin(adminId);
        Review review = reviews.getByPk(id);
        if (review == null || review.isDeleted()) throw new ResponseStatusException(NOT_FOUND);
        review.delete();
        reviews.update(review);
    }
}
