package vn.carenta.dao;

import vn.carenta.entity.Review;
import vn.carenta.hibernateDao.IGenericDao;
import vn.carenta.hibernateDao.QueryObject;
import vn.carenta.wrapper.ReviewSummary;

import java.util.List;

public interface IReviewDao extends IGenericDao<Long, Review> {
    List<Review> listForAdmin();

    boolean existsByBookingId(Long id);

    ReviewSummary getCarSummary(Long id);

    List<Review> findByCarId(Long id, QueryObject query);

    ReviewSummary getOwnerSummary(Long id);

    List<Review> findByOwnerId(Long id, QueryObject query);
}
