package vn.carenta.service;

import vn.carenta.entity.Car;
import vn.carenta.wrapper.CarDetailsRequest;
import vn.carenta.wrapper.CarWrapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface CarService {

    List<CarWrapper> listPublicCars(
            String brand, BigDecimal maxPrice, LocalDateTime pickupAt, LocalDateTime returnAt);

    CarWrapper getById(Long accountId, Long carId);

    boolean isAvailable(Long accountId, Long carId, LocalDateTime pickupAt, LocalDateTime returnAt);

    List<CarWrapper> listMyCars(Long accountId);

    CarWrapper create(Long accountId, CarDetailsRequest request);

    CarWrapper update(Long accountId, Long carId, CarDetailsRequest request);

    CarWrapper setVisibility(Long accountId, Long carId, boolean listed);

    void delete(Long id, Long carId);

    Car findCar(Long id);
}
