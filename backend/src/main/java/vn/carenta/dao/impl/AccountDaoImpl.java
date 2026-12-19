package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.IAccountDao;
import vn.carenta.entity.Account;
import vn.carenta.entity.BookingStatus;
import vn.carenta.hibernateDao.HibernateGenericDao;

import java.util.List;

@Repository
public class AccountDaoImpl extends HibernateGenericDao<Long, Account> implements IAccountDao {

    public AccountDaoImpl(EntityManager entityManager) {
        super(Account.class, entityManager);
    }

    @Override
    public List<Account> listAccounts() {
        return getEntityManager().createQuery("SELECT a FROM Account a ORDER BY a.id DESC", Account.class)
                .getResultList();
    }

    @Override
    public boolean hasActiveTrip(Long id) {
        return getEntityManager().createQuery("""
                SELECT COUNT(b) FROM Booking b
                WHERE (b.renter.id = :id OR b.car.owner.id = :id) AND b.status IN :active
                """, Long.class)
                .setParameter("id", id)
                .setParameter("active", List.of(BookingStatus.IN_PROGRESS, BookingStatus.RETURNED))
                .getSingleResult() > 0;
    }

    @Override
    public Account findByEmail(String email) {
        return getEntityManager().createQuery(
                        "SELECT a FROM Account a WHERE a.email = :email", Account.class)
                .setParameter("email", email)
                .getSingleResultOrNull();
    }

    @Override
    public Account findByPhone(String phone) {
        return getEntityManager().createQuery(
                        "SELECT a FROM Account a WHERE a.phone = :phone", Account.class)
                .setParameter("phone", phone)
                .getSingleResultOrNull();
    }
}
