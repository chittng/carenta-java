package vn.carenta.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id", nullable = false)
    private Car car;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "renter_id", nullable = false)
    private Account renter;

    @Column(name = "pickup_at", nullable = false)
    private LocalDateTime pickupAt;

    @Column(name = "return_at", nullable = false)
    private LocalDateTime returnAt;

    @Column(name = "rental_days", nullable = false)
    private long rentalDays;

    @Column(name = "price_per_day", nullable = false, precision = 12, scale = 0)
    private BigDecimal pricePerDay;

    @Column(name = "total_price", nullable = false, precision = 19, scale = 0)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(16)")
    private BookingStatus status = BookingStatus.PENDING;

    @Column(length = 500)
    private String note;

    private LocalDateTime startedAt;
    private LocalDateTime returnedAt;
    private LocalDateTime completedAt;
    private Long cancelledBy;
    @Column(name = "cancelled_by_admin", nullable = false, columnDefinition = "boolean default false")
    private boolean cancelledByAdmin;

    protected Booking() {
    }

    public Booking(Car car, Account renter, LocalDateTime pickupAt, LocalDateTime returnAt, String note) {
        this.car = car;
        this.renter = renter;
        this.pickupAt = pickupAt;
        this.returnAt = returnAt;
        this.note = note;

        long minutes = Duration.between(pickupAt, returnAt).toMinutes();
        this.rentalDays = Math.ceilDiv(minutes, 24 * 60);
        this.pricePerDay = car.getPricePerDay();
        this.totalPrice = pricePerDay.multiply(BigDecimal.valueOf(rentalDays));
    }

    public Long getId() {
        return id;
    }

    public Car getCar() {
        return car;
    }

    public Account getRenter() {
        return renter;
    }

    public LocalDateTime getPickupAt() {
        return pickupAt;
    }

    public LocalDateTime getReturnAt() {
        return returnAt;
    }

    public long getRentalDays() {
        return rentalDays;
    }

    public BigDecimal getPricePerDay() {
        return pricePerDay;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void approve() {
        status = BookingStatus.APPROVED;
    }

    public void reject() {
        status = BookingStatus.REJECTED;
    }

    public LocalDateTime getStartedAt() { return startedAt; }
    public LocalDateTime getReturnedAt() { return returnedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public Long getCancelledBy() { return cancelledBy; }

    public void start(LocalDateTime now) {
        startedAt = now;
        status = BookingStatus.IN_PROGRESS;
    }

    public void returnCar(LocalDateTime now) {
        returnedAt = now;
        status = BookingStatus.RETURNED;
    }

    public void complete(LocalDateTime now) {
        completedAt = now;
        status = BookingStatus.COMPLETED;
    }

    public boolean isCancelledByAdmin() { return cancelledByAdmin; }

    public void cancelByAdmin(Long accountId) {
        cancel(accountId);
        cancelledByAdmin = true;
    }

    public void cancel(Long accountId) {
        cancelledBy = accountId;
        status = BookingStatus.CANCELLED;
    }

    public String getNote() {
        return note;
    }
}
