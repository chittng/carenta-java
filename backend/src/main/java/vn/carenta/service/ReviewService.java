package vn.carenta.service;

import vn.carenta.hibernateDao.QueryObject;
import vn.carenta.wrapper.ReviewRequest;
import vn.carenta.wrapper.ReviewSummary;
import vn.carenta.wrapper.ReviewWrapper;

public interface ReviewService {

    ReviewWrapper create(Long accountId, Long bookingId, ReviewRequest body);

    ReviewSummary forCar(Long carId, QueryObject query);

    ReviewSummary forOwner(Long ownerId, QueryObject query);
}
