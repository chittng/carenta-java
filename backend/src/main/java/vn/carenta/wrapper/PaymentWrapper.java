package vn.carenta.wrapper;

import vn.carenta.entity.Payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentWrapper {
    private Long id;
    private Long bookingId;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    private Payment.Kind kind;
    private BigDecimal amount;
    private LocalDateTime createdAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Payment.Kind getKind() {
        return kind;
    }

    public void setKind(Payment.Kind kind) {
        this.kind = kind;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
