package vn.carenta.wrapper;

import jakarta.validation.constraints.NotNull;
import vn.carenta.entity.BookingStatus;

public class BookingDecisionRequest {
    @NotNull
    private BookingStatus status;

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }
}
