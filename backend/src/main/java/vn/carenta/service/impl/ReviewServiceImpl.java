package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.ReviewConverter;
import vn.carenta.dao.IReviewDao;
import vn.carenta.entity.Booking;
import vn.carenta.entity.BookingStatus;
import vn.carenta.entity.Review;
import vn.carenta.hibernateDao.QueryObject;
import vn.carenta.service.CarService;
import vn.carenta.service.ReviewService;
import vn.carenta.wrapper.ReviewRequest;
import vn.carenta.wrapper.ReviewSummary;
import vn.carenta.wrapper.ReviewWrapper;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class ReviewServiceImpl implements ReviewService {
    private final IReviewDao reviews;
    private final BookingAccess access;
    private final CarService cars;
    private final ReviewConverter converter;

    public ReviewServiceImpl(
            IReviewDao reviews,
            BookingAccess access,
            CarService cars,
            ReviewConverter converter) {
        this.reviews = reviews;
        this.access = access;
        this.cars = cars;
        this.converter = converter;
    }

    @Override
    public ReviewWrapper create(Long accountId, Long bookingId, ReviewRequest body) {
        Booking booking = access.renter(accountId, bookingId);
        if (booking.getStatus() != BookingStatus.COMPLETED || reviews.existsByBookingId(bookingId)) {
            throw new ResponseStatusException(CONFLICT, "Chỉ được đánh giá một lần sau khi hoàn thành chuyến");
        }
        Review review = new Review(booking,
                body.getCarRating(), body.getOwnerRating(), body.getComment(), RentalPeriod.now());
        reviews.create(review);
        return converter.toWrapper(review);
    }

    @Override
    public ReviewSummary forCar(Long carId, QueryObject query) {
        if (!cars.findCar(carId).isListed()) {
            throw new ResponseStatusException(NOT_FOUND);
        }
        ReviewSummary summary = reviews.getCarSummary(carId);
        summary.setItems(converter.toWrapperList(reviews.findByCarId(carId, query)));
        return summary;
    }

    @Override
    public ReviewSummary forOwner(Long ownerId, QueryObject query) {
        ReviewSummary summary = reviews.getOwnerSummary(ownerId);
        summary.setItems(converter.toWrapperList(reviews.findByOwnerId(ownerId, query)));
        return summary;
    }
}
