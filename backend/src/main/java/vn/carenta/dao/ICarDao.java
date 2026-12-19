package vn.carenta.dao;

import vn.carenta.entity.Car;
import vn.carenta.hibernateDao.IGenericDao;

import java.util.List;

public interface ICarDao extends IGenericDao<Long, Car> {
    List<Car> listForAdmin();

    List<Car> findByOwnerId(Long id);

    List<Car> findListedCars();
}
