package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.IReviewDao;
import vn.carenta.entity.Review;
import vn.carenta.hibernateDao.HibernateGenericDao;
import vn.carenta.hibernateDao.QueryObject;
import vn.carenta.wrapper.ReviewSummary;

import java.util.List;

@Repository
public class ReviewDaoImpl extends HibernateGenericDao<Long, Review> implements IReviewDao {

    @Override
    public List<Review> listForAdmin() {
        return getEntityManager().createQuery("""
                SELECT r FROM Review r JOIN FETCH r.booking b JOIN FETCH b.renter JOIN FETCH b.car c
                JOIN FETCH c.owner WHERE r.deleted = false ORDER BY r.id DESC
                """, Review.class).getResultList();
    }

    public ReviewDaoImpl(EntityManager entityManager) {
        super(Review.class, entityManager);
    }

    @Override
    public boolean existsByBookingId(Long id) {
        return getEntityManager().createQuery(
                        "SELECT COUNT(r) FROM Review r WHERE r.booking.id = :id", Long.class)
                .setParameter("id", id)
                .getSingleResult() > 0;
    }

    @Override
    public ReviewSummary getCarSummary(Long id) {
        return getEntityManager().createQuery("""
                SELECT new vn.carenta.wrapper.ReviewSummary(COUNT(r), AVG(r.carRating))
                FROM Review r WHERE r.deleted = false AND r.booking.car.id = :id
                """, ReviewSummary.class)
                .setParameter("id", id)
                .getSingleResult();
    }

    @Override
    public List<Review> findByCarId(Long id, QueryObject query) {
        return getEntityManager().createQuery("""
                SELECT r FROM Review r WHERE r.deleted = false AND r.booking.car.id = :id ORDER BY r.id DESC
                """, Review.class)
                .setParameter("id", id)
                .setFirstResult(query.getOffset())
                .setMaxResults(query.getPageSize())
                .getResultList();
    }

    @Override
    public ReviewSummary getOwnerSummary(Long id) {
        return getEntityManager().createQuery("""
                SELECT new vn.carenta.wrapper.ReviewSummary(COUNT(r), AVG(r.ownerRating))
                FROM Review r WHERE r.deleted = false AND r.booking.car.owner.id = :id
                """, ReviewSummary.class)
                .setParameter("id", id)
                .getSingleResult();
    }

    @Override
    public List<Review> findByOwnerId(Long id, QueryObject query) {
        return getEntityManager().createQuery("""
                SELECT r FROM Review r WHERE r.deleted = false AND r.booking.car.owner.id = :id ORDER BY r.id DESC
                """, Review.class)
                .setParameter("id", id)
                .setFirstResult(query.getOffset())
                .setMaxResults(query.getPageSize())
                .getResultList();
    }
}
