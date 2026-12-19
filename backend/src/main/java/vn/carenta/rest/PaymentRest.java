package vn.carenta.rest;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.PaymentRequest;
import vn.carenta.wrapper.PaymentSummary;

public interface PaymentRest {

    @GetMapping
    ResponseEntity<PaymentSummary> history(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @PostMapping
    ResponseEntity<PaymentSummary> pay(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody PaymentRequest request);
}
