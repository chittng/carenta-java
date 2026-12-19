package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.IPaymentDao;
import vn.carenta.entity.Payment;
import vn.carenta.hibernateDao.HibernateGenericDao;

import java.util.List;

@Repository
public class PaymentDaoImpl extends HibernateGenericDao<Long, Payment> implements IPaymentDao {

    @Override
    public List<Payment> listForAdmin() {
        return getEntityManager().createQuery("""
                SELECT p FROM Payment p ORDER BY p.id DESC
                """, Payment.class).getResultList();
    }

    public PaymentDaoImpl(EntityManager entityManager) {
        super(Payment.class, entityManager);
    }

    @Override
    public List<Payment> findByBookingId(Long id) {
        return getEntityManager().createQuery(
                        "SELECT p FROM Payment p WHERE p.booking.id = :id ORDER BY p.id", Payment.class)
                .setParameter("id", id)
                .getResultList();
    }
}
