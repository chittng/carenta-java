package vn.carenta.converter;

import org.springframework.stereotype.Component;
import vn.carenta.entity.Booking;
import vn.carenta.entity.Review;
import vn.carenta.wrapper.ReviewWrapper;

import java.util.ArrayList;
import java.util.List;

@Component
public class ReviewConverter {

    public ReviewWrapper toWrapper(Review review) {
        ReviewWrapper wrapper = new ReviewWrapper();
        Booking booking = review.getBooking();
        wrapper.setId(review.getId());
        wrapper.setCarId(booking.getCar().getId());
        wrapper.setCarName(booking.getCar().getBrand() + " " + booking.getCar().getModel());
        wrapper.setOwnerId(booking.getCar().getOwner().getId());
        wrapper.setRenterName(booking.getRenter().getName());
        wrapper.setCarRating(review.getCarRating());
        wrapper.setOwnerRating(review.getOwnerRating());
        wrapper.setComment(review.getComment());
        wrapper.setCreatedAt(review.getCreatedAt());
        return wrapper;
    }

    public List<ReviewWrapper> toWrapperList(List<Review> entities) {
        List<ReviewWrapper> result = new ArrayList<>();
        for (Review entity : entities) {
            result.add(toWrapper(entity));
        }
        return result;
    }
}
