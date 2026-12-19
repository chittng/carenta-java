package vn.carenta.converter;

import org.springframework.stereotype.Component;
import vn.carenta.entity.Booking;
import vn.carenta.wrapper.BookingWrapper;

import java.util.ArrayList;
import java.util.List;

@Component
public class BookingConverter {

    public BookingWrapper toWrapper(Booking booking) {
        BookingWrapper wrapper = new BookingWrapper();
        wrapper.setId(booking.getId());
        wrapper.setCarId(booking.getCar().getId());
        wrapper.setCarBrand(booking.getCar().getBrand());
        wrapper.setCarModel(booking.getCar().getModel());
        wrapper.setRenterId(booking.getRenter().getId());
        wrapper.setRenterName(booking.getRenter().getName());
        wrapper.setPickupAt(booking.getPickupAt());
        wrapper.setReturnAt(booking.getReturnAt());
        wrapper.setRentalDays(booking.getRentalDays());
        wrapper.setPricePerDay(booking.getPricePerDay());
        wrapper.setTotalPrice(booking.getTotalPrice());
        wrapper.setStatus(booking.getStatus());
        wrapper.setNote(booking.getNote());
        wrapper.setCancelledBy(booking.getCancelledBy());
        wrapper.setCancelledByAdmin(booking.isCancelledByAdmin());
        wrapper.setOwnerName(booking.getCar().getOwner().getName());
        wrapper.setStartedAt(booking.getStartedAt());
        wrapper.setReturnedAt(booking.getReturnedAt());
        wrapper.setCompletedAt(booking.getCompletedAt());
        return wrapper;
    }

    public List<BookingWrapper> toWrapperList(List<Booking> entities) {
        List<BookingWrapper> result = new ArrayList<>();
        for (Booking entity : entities) {
            result.add(toWrapper(entity));
        }
        return result;
    }
}
