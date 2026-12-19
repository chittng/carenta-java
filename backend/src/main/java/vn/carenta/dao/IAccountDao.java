package vn.carenta.dao;

import vn.carenta.entity.Account;
import vn.carenta.hibernateDao.IGenericDao;

import java.util.List;

public interface IAccountDao extends IGenericDao<Long, Account> {

    Account findByEmail(String email);

    Account findByPhone(String phone);

    List<Account> listAccounts();

    boolean hasActiveTrip(Long id);
}
