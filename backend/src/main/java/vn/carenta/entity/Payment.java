package vn.carenta.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments", uniqueConstraints = @UniqueConstraint(columnNames = {"booking_id", "kind"}))
public class Payment {
    public enum Kind { DEPOSIT, PAYMENT, REFUND }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id")
    private Booking booking;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Kind kind;
    @Column(nullable = false, precision = 19, scale = 0)
    private BigDecimal amount;
    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Payment() {}

    public Payment(Booking booking, Kind kind, BigDecimal amount, LocalDateTime now) {
        this.booking = booking;
        this.kind = kind;
        this.amount = amount;
        this.createdAt = now;
    }

    public Booking getBooking() { return booking; }
    public Long getId() { return id; }
    public Kind getKind() { return kind; }
    public BigDecimal getAmount() { return amount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
