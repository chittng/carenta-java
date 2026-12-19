package vn.carenta.dao;

import vn.carenta.entity.Booking;
import vn.carenta.hibernateDao.IGenericDao;

import java.time.LocalDateTime;
import java.util.List;

public interface IBookingDao extends IGenericDao<Long, Booking> {
    List<Booking> listForAdmin();

    List<Booking> findByCarOwnerId(Long ownerId);

    List<Booking> findByRenterId(Long renterId);

    boolean hasOpenBookings(Long carId);

    boolean hasUnreturnedCar(Long carId);

    boolean hasReservedOverlap(Long carId, LocalDateTime pickupAt, LocalDateTime returnAt);
}
