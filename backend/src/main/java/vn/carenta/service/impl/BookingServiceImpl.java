package vn.carenta.service.impl;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.BookingConverter;
import vn.carenta.dao.IBookingDao;
import vn.carenta.dao.IReviewDao;
import vn.carenta.entity.Account;
import vn.carenta.entity.Booking;
import vn.carenta.entity.BookingStatus;
import vn.carenta.entity.Car;
import vn.carenta.service.AccountService;
import vn.carenta.service.BookingService;
import vn.carenta.service.CarService;
import vn.carenta.service.PaymentService;
import vn.carenta.wrapper.BookingWrapper;
import vn.carenta.wrapper.CreateBookingRequest;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class BookingServiceImpl implements BookingService {
    private final AccountService accountService;
    private final CarService cars;
    private final IBookingDao bookingDao;
    private final BookingAccess access;
    private final PaymentService payments;
    private final IReviewDao reviews;
    private final BookingConverter converter;

    public BookingServiceImpl(
            AccountService accountService,
            CarService cars,
            IBookingDao bookingDao,
            BookingAccess access,
            PaymentService payments,
            IReviewDao reviews,
            BookingConverter converter) {
        this.accountService = accountService;
        this.cars = cars;
        this.bookingDao = bookingDao;
        this.access = access;
        this.payments = payments;
        this.reviews = reviews;
        this.converter = converter;
    }

    @Override
    public List<BookingWrapper> listReceived(Long accountId) {
        Account owner = accountService.requireCurrentAccount(accountId);
        return converter.toWrapperList(bookingDao.findByCarOwnerId(owner.getId()));
    }

    @Override
    public List<BookingWrapper> listMyBookings(Long accountId) {
        Account renter = accountService.requireCurrentAccount(accountId);
        return converter.toWrapperList(bookingDao.findByRenterId(renter.getId()));
    }

    @Override
    public BookingWrapper create(Long accountId, CreateBookingRequest request) {
        Account renter = accountService.requireCurrentAccount(accountId);
        RentalPeriod.validate(request.getPickupAt(), request.getReturnAt());
        Car car = cars.findCar(request.getCarId());
        if (!car.isListed()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (car.getOwner() == null || car.isOwnedBy(renter.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ có thể yêu cầu thuê xe của chủ xe khác");
        }
        if (bookingDao.hasReservedOverlap(car.getId(), request.getPickupAt(), request.getReturnAt())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Xe đã có lịch thuê");
        }
        Booking booking = new Booking(car, renter, request.getPickupAt(), request.getReturnAt(), request.getNote());
        bookingDao.create(booking);
        return converter.toWrapper(booking);
    }

    @Override
    public BookingWrapper decide(Long accountId, Long bookingId, BookingStatus status) {
        Booking booking = access.owner(accountId, bookingId);
        if (status != BookingStatus.APPROVED && status != BookingStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn APPROVED hoặc REJECTED");
        }
        if (booking.getStatus() == status) {
            return converter.toWrapper(booking);
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn thuê đã được xử lý");
        }
        if (status == BookingStatus.APPROVED) {
            if (!booking.getCar().isListed() || booking.getRenter().isLocked()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Xe đang ẩn hoặc tài khoản người thuê đã bị khóa.");
            }
            if (RentalPeriod.hasStarted(booking.getPickupAt())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Đã đến giờ nhận xe");
            }
            if (bookingDao.hasReservedOverlap(booking.getCar().getId(), booking.getPickupAt(), booking.getReturnAt())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Xe đã có đơn được duyệt trùng giờ");
            }
            booking.approve();
        } else {
            booking.reject();
        }
        bookingDao.update(booking);
        return converter.toWrapper(booking);
    }

    @Override
    public BookingWrapper cancel(Long accountId, Long bookingId) {
        Booking booking = access.participant(accountId, bookingId);
        if (booking.getStatus() == BookingStatus.CANCELLED) return converter.toWrapper(booking);
        boolean owner = booking.getCar().isOwnedBy(accountId);
        if (booking.getStatus() == BookingStatus.PENDING) {
            if (owner) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chủ xe có thể từ chối đơn");
        } else if (booking.getStatus() == BookingStatus.APPROVED) {
            if (!owner && RentalPeriod.hasStarted(booking.getPickupAt())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Đã đến giờ nhận xe");
            }
            payments.refundOnCancellation(booking);
        } else {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể hủy đơn này");
        }
        booking.cancel(accountId);
        bookingDao.update(booking);
        return converter.toWrapper(booking);
    }

    @Override
    public BookingWrapper detail(Long accountId, Long bookingId) {
        Booking booking = access.participant(accountId, bookingId);
        BookingWrapper result = converter.toWrapper(booking);
        result.setReviewed(reviews.existsByBookingId(bookingId));
        return result;
    }

    @Override
    public BookingWrapper start(Long accountId, Long id) {
        Booking booking = access.owner(accountId, id);
        LocalDateTime now = RentalPeriod.now();
        if (booking.getStatus() != BookingStatus.APPROVED || now.isBefore(booking.getPickupAt())
                || !now.isBefore(booking.getReturnAt())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ giao xe trong thời gian thuê đã duyệt");
        }
        if (booking.getRenter().isLocked()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tài khoản người thuê đã bị khóa.");
        }
        if (payments.summary(booking).getDue().signum() != 0 || bookingDao.hasUnreturnedCar(booking.getCar().getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chưa trả đủ tiền hoặc xe chưa được trả");
        }
        booking.start(now);
        bookingDao.update(booking);
        return converter.toWrapper(booking);
    }

    @Override
    public BookingWrapper returnCar(Long accountId, Long id) {
        Booking booking = access.renter(accountId, id);
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chuyến chưa bắt đầu hoặc đã trả xe");
        }
        booking.returnCar(RentalPeriod.now());
        bookingDao.update(booking);
        return converter.toWrapper(booking);
    }

    @Override
    public BookingWrapper complete(Long accountId, Long id) {
        Booking booking = access.owner(accountId, id);
        if (booking.getStatus() != BookingStatus.RETURNED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cần xác nhận trả xe trước");
        }
        booking.complete(RentalPeriod.now());
        bookingDao.update(booking);
        return converter.toWrapper(booking);
    }
}
