package vn.carenta.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
public class Review {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", unique = true)
    private Booking booking;

    @Column(nullable = false)
    private int carRating;
    @Column(nullable = false)
    private int ownerRating;
    @Column(length = 1000)
    private String comment;
    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean deleted;

    public boolean isDeleted() { return deleted; }
    public void delete() { deleted = true; }

    protected Review() {}

    public Review(Booking booking, int carRating, int ownerRating, String comment, LocalDateTime createdAt) {
        this.booking = booking;
        this.carRating = carRating;
        this.ownerRating = ownerRating;
        this.comment = comment == null ? null : comment.strip();
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public int getCarRating() { return carRating; }
    public int getOwnerRating() { return ownerRating; }
    public String getComment() { return comment; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
