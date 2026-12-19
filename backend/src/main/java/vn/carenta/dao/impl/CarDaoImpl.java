package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.ICarDao;
import vn.carenta.entity.Car;
import vn.carenta.hibernateDao.HibernateGenericDao;

import java.util.List;

@Repository
public class CarDaoImpl extends HibernateGenericDao<Long, Car> implements ICarDao {

    @Override
    public List<Car> listForAdmin() {
        return getEntityManager().createQuery("""
                SELECT c FROM Car c LEFT JOIN FETCH c.owner WHERE c.deleted = false ORDER BY c.id DESC
                """, Car.class).getResultList();
    }

    public CarDaoImpl(EntityManager entityManager) {
        super(Car.class, entityManager);
    }

    @Override
    public List<Car> findByOwnerId(Long id) {
        return getEntityManager().createQuery(
                        "SELECT c FROM Car c WHERE c.owner.id = :id AND c.deleted = false ORDER BY c.id DESC", Car.class)
                .setParameter("id", id)
                .getResultList();
    }

    @Override
    public List<Car> findListedCars() {
        return getEntityManager().createQuery(
                        """
                        SELECT c FROM Car c LEFT JOIN c.owner o
                        WHERE c.listed = true AND c.deleted = false AND c.moderation = :approved
                          AND (o.id IS NULL OR o.locked = false)
                        ORDER BY c.pricePerDay, c.id
                        """, Car.class)
                .setParameter("approved", Car.Moderation.APPROVED)
                .getResultList();
    }
}
