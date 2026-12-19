package vn.carenta.dao;

import vn.carenta.entity.Payment;
import vn.carenta.hibernateDao.IGenericDao;

import java.util.List;

public interface IPaymentDao extends IGenericDao<Long, Payment> {
    List<Payment> listForAdmin();

    List<Payment> findByBookingId(Long id);
}
