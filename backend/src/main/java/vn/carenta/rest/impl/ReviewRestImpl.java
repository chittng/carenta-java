package vn.carenta.rest.impl;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.hibernateDao.QueryObject;
import vn.carenta.rest.ReviewRest;
import vn.carenta.service.ReviewService;
import vn.carenta.wrapper.ReviewRequest;
import vn.carenta.wrapper.ReviewSummary;
import vn.carenta.wrapper.ReviewWrapper;

@RestController
@RequestMapping("/api")
public class ReviewRestImpl implements ReviewRest {
    private final ReviewService reviews;

    public ReviewRestImpl(ReviewService reviews) {
        this.reviews = reviews;
    }

    @Override
    public ResponseEntity<ReviewWrapper> create(Long accountId, Long id, ReviewRequest body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviews.create(accountId, id, body));
    }

    @Override
    public ResponseEntity<ReviewSummary> car(Long id, int page, int size) {
        return ResponseEntity.ok(reviews.forCar(id, new QueryObject(page, size)));
    }

    @Override
    public ResponseEntity<ReviewSummary> owner(Long id, int page, int size) {
        return ResponseEntity.ok(reviews.forOwner(id, new QueryObject(page, size)));
    }
}
