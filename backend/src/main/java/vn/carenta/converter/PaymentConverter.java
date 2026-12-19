package vn.carenta.converter;

import org.springframework.stereotype.Component;
import vn.carenta.entity.Payment;
import vn.carenta.wrapper.PaymentWrapper;

import java.util.ArrayList;
import java.util.List;

@Component
public class PaymentConverter {

    public PaymentWrapper toWrapper(Payment payment) {
        PaymentWrapper wrapper = new PaymentWrapper();
        wrapper.setId(payment.getId());
        wrapper.setBookingId(payment.getBooking().getId());
        wrapper.setKind(payment.getKind());
        wrapper.setAmount(payment.getAmount());
        wrapper.setCreatedAt(payment.getCreatedAt());
        return wrapper;
    }

    public List<PaymentWrapper> toWrapperList(List<Payment> entities) {
        List<PaymentWrapper> result = new ArrayList<>();
        for (Payment entity : entities) {
            result.add(toWrapper(entity));
        }
        return result;
    }
}
