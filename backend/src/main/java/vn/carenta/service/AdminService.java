package vn.carenta.service;

import vn.carenta.wrapper.*;
import java.util.List;

public interface AdminService {
    List<CarWrapper> cars(Long adminId);
    void moderateCar(Long adminId, Long id, boolean approve);
    List<BookingWrapper> bookings(Long adminId);
    void cancelBooking(Long adminId, Long id);
    List<PaymentWrapper> payments(Long adminId);
    List<ReviewWrapper> reviews(Long adminId);
    void deleteReview(Long adminId, Long id);
}
