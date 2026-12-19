package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.PaymentConverter;
import vn.carenta.dao.IPaymentDao;
import vn.carenta.entity.Booking;
import vn.carenta.entity.BookingStatus;
import vn.carenta.entity.Payment;
import vn.carenta.entity.Payment.Kind;
import vn.carenta.service.PaymentService;
import vn.carenta.wrapper.PaymentSummary;
import vn.carenta.wrapper.PaymentWrapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {
    private final IPaymentDao payments;
    private final BookingAccess access;
    private final PaymentConverter converter;

    public PaymentServiceImpl(
            IPaymentDao payments,
            BookingAccess access,
            PaymentConverter converter) {
        this.payments = payments;
        this.access = access;
        this.converter = converter;
    }

    @Override
    public PaymentSummary history(Long accountId, Long bookingId) {
        return summary(access.participant(accountId, bookingId));
    }

    @Override
    public PaymentSummary summary(Booking booking) {
        List<Payment> transactions = payments.findByBookingId(booking.getId());
        PaymentSummary result = new PaymentSummary();
        BigDecimal total = booking.getTotalPrice();
        result.setTotal(total);
        result.setDeposit(total.multiply(new BigDecimal("0.30")).setScale(0, RoundingMode.CEILING));
        result.setTransactions(converter.toWrapperList(transactions));

        BigDecimal paid = BigDecimal.ZERO;
        BigDecimal refunded = BigDecimal.ZERO;
        for (Payment payment : transactions) {
            if (payment.getKind() == Kind.REFUND) {
                refunded = refunded.add(payment.getAmount());
            } else {
                paid = paid.add(payment.getAmount());
            }
        }
        result.setPaid(paid);
        result.setRefunded(refunded);
        if (booking.getStatus() == BookingStatus.APPROVED) {
            result.setDue(total.subtract(paid));
        }
        return result;
    }

    @Override
    public PaymentSummary pay(Long accountId, Long bookingId, Kind kind) {
        Booking booking = access.renter(accountId, bookingId);
        if (kind == Kind.REFUND) throw new ResponseStatusException(BAD_REQUEST);
        if (booking.getStatus() != BookingStatus.APPROVED || RentalPeriod.hasStarted(booking.getReturnAt())) {
            throw new ResponseStatusException(CONFLICT, "Đơn chưa được duyệt hoặc đã quá hạn thanh toán");
        }
        PaymentSummary current = summary(booking);
        for (PaymentWrapper payment : current.getTransactions()) {
            if (payment.getKind() == kind) return current;
        }
        if (current.getDue().signum() <= 0) throw new ResponseStatusException(CONFLICT, "Đã thanh toán đủ");
        BigDecimal amount = kind == Kind.DEPOSIT ? current.getDeposit() : current.getDue();
        payments.create(new Payment(booking, kind, amount, RentalPeriod.now()));
        return summary(booking);
    }

    @Override
    public void refundOnCancellation(Booking booking) {
        PaymentSummary current = summary(booking);
        if (current.getPaid().signum() > 0 && current.getRefunded().signum() == 0) {
            payments.create(new Payment(booking, Kind.REFUND, current.getPaid(), RentalPeriod.now()));
        }
    }
}
