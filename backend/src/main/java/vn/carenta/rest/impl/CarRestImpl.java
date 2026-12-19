package vn.carenta.rest.impl;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.rest.CarRest;
import vn.carenta.service.CarService;
import vn.carenta.wrapper.CarDetailsRequest;
import vn.carenta.wrapper.CarVisibilityRequest;
import vn.carenta.wrapper.CarWrapper;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cars")
public class CarRestImpl implements CarRest {
    private final CarService carService;

    public CarRestImpl(CarService carService) {
        this.carService = carService;
    }

    @Override
    public ResponseEntity<List<CarWrapper>> listPublicCars(
            String brand,
            BigDecimal maxPrice,
            LocalDateTime pickupAt,
            LocalDateTime returnAt) {
        return ResponseEntity.ok(carService.listPublicCars(brand, maxPrice, pickupAt, returnAt));
    }

    @Override
    public ResponseEntity<CarWrapper> getById(Long accountId, Long id) {
        return ResponseEntity.ok(carService.getById(accountId, id));
    }

    @Override
    public ResponseEntity<Map<String, Boolean>> getAvailability(
            Long accountId,
            Long id,
            LocalDateTime pickupAt,
            LocalDateTime returnAt) {
        boolean available = carService.isAvailable(accountId, id, pickupAt, returnAt);
        return ResponseEntity.ok(Map.of("available", available));
    }

    @Override
    public ResponseEntity<List<CarWrapper>> listMyCars(Long accountId) {
        return ResponseEntity.ok(carService.listMyCars(accountId));
    }

    @Override
    public ResponseEntity<CarWrapper> create(Long accountId, CarDetailsRequest request) {
        CarWrapper car = carService.create(accountId, request);
        return ResponseEntity.created(URI.create("/api/cars/" + car.getId())).body(car);
    }

    @Override
    public ResponseEntity<CarWrapper> update(Long accountId, Long id, CarDetailsRequest request) {
        return ResponseEntity.ok(carService.update(accountId, id, request));
    }

    @Override
    public ResponseEntity<Void> delete(Long accountId, Long id) {
        carService.delete(accountId, id);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<CarWrapper> setVisibility(Long accountId, Long id, CarVisibilityRequest request) {
        return ResponseEntity.ok(carService.setVisibility(accountId, id, request.getListed()));
    }
}
