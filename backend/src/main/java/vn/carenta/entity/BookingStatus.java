package vn.carenta.entity;

import java.util.Set;

public enum BookingStatus {
    PENDING, APPROVED, IN_PROGRESS, RETURNED, COMPLETED, REJECTED, CANCELLED;

    public static final Set<BookingStatus> RESERVED = Set.of(APPROVED, IN_PROGRESS, RETURNED);
    public static final Set<BookingStatus> OPEN = Set.of(PENDING, APPROVED, IN_PROGRESS, RETURNED);
}
