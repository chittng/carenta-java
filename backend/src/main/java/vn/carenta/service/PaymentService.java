package vn.carenta.service;

import vn.carenta.entity.Booking;
import vn.carenta.entity.Payment.Kind;
import vn.carenta.wrapper.PaymentSummary;

public interface PaymentService {

    PaymentSummary history(Long accountId, Long bookingId);

    PaymentSummary summary(Booking booking);

    PaymentSummary pay(Long accountId, Long bookingId, Kind kind);

    void refundOnCancellation(Booking booking);
}
