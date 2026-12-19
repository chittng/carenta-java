package vn.carenta.rest.impl;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.rest.PaymentRest;
import vn.carenta.service.PaymentService;
import vn.carenta.wrapper.PaymentRequest;
import vn.carenta.wrapper.PaymentSummary;

@RestController
@RequestMapping("/api/bookings/{id}/payments")
public class PaymentRestImpl implements PaymentRest {
    private final PaymentService payments;

    public PaymentRestImpl(PaymentService payments) {
        this.payments = payments;
    }

    @Override
    public ResponseEntity<PaymentSummary> history(Long accountId, Long id) {
        return ResponseEntity.ok(payments.history(accountId, id));
    }

    @Override
    public ResponseEntity<PaymentSummary> pay(Long accountId, Long id, PaymentRequest request) {
        return ResponseEntity.ok(payments.pay(accountId, id, request.getKind()));
    }
}
