package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.IBookingDao;
import vn.carenta.entity.Booking;
import vn.carenta.entity.BookingStatus;
import vn.carenta.hibernateDao.HibernateGenericDao;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public class BookingDaoImpl extends HibernateGenericDao<Long, Booking> implements IBookingDao {

    @Override
    public List<Booking> listForAdmin() {
        return getEntityManager().createQuery("""
                SELECT b FROM Booking b JOIN FETCH b.renter JOIN FETCH b.car c JOIN FETCH c.owner ORDER BY b.id DESC
                """, Booking.class).getResultList();
    }

    public BookingDaoImpl(EntityManager entityManager) {
        super(Booking.class, entityManager);
    }

    @Override
    public List<Booking> findByCarOwnerId(Long ownerId) {
        return getEntityManager().createQuery("""
                        SELECT b FROM Booking b
                        WHERE b.car.owner.id = :ownerId
                        ORDER BY b.id DESC
                        """, Booking.class)
                .setParameter("ownerId", ownerId)
                .getResultList();
    }

    @Override
    public List<Booking> findByRenterId(Long renterId) {
        return getEntityManager().createQuery("""
                        SELECT b FROM Booking b
                        WHERE b.renter.id = :renterId
                        ORDER BY b.id DESC
                        """, Booking.class)
                .setParameter("renterId", renterId)
                .getResultList();
    }

    @Override
    public boolean hasOpenBookings(Long carId) {
        return getEntityManager().createQuery(
                        "SELECT COUNT(b) FROM Booking b WHERE b.car.id = :id AND b.status IN :open", Long.class)
                .setParameter("id", carId)
                .setParameter("open", BookingStatus.OPEN)
                .getSingleResult() > 0;
    }

    @Override
    public boolean hasUnreturnedCar(Long carId) {
        return getEntityManager().createQuery(
                        "SELECT COUNT(b) FROM Booking b WHERE b.car.id = :id AND b.status = :active", Long.class)
                .setParameter("id", carId)
                .setParameter("active", BookingStatus.IN_PROGRESS)
                .getSingleResult() > 0;
    }

    @Override
    public boolean hasReservedOverlap(Long carId, LocalDateTime pickupAt, LocalDateTime returnAt) {
        return getEntityManager().createQuery("""
                        SELECT COUNT(b) FROM Booking b
                        WHERE b.car.id = :carId AND b.status IN :reserved
                          AND b.pickupAt < :returnAt AND b.returnAt > :pickupAt
                        """, Long.class)
                .setParameter("carId", carId)
                .setParameter("reserved", BookingStatus.RESERVED)
                .setParameter("pickupAt", pickupAt)
                .setParameter("returnAt", returnAt)
                .getSingleResult() > 0;
    }
}
