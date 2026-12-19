package vn.carenta.wrapper;

import jakarta.validation.constraints.NotNull;
import vn.carenta.entity.Payment;

public class PaymentRequest {
    @NotNull
    private Payment.Kind kind;

    public Payment.Kind getKind() {
        return kind;
    }

    public void setKind(Payment.Kind kind) {
        this.kind = kind;
    }
}
