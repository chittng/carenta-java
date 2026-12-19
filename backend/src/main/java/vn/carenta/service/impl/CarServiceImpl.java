package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.CarConverter;
import vn.carenta.dao.IBookingDao;
import vn.carenta.dao.ICarDao;
import vn.carenta.dao.IReviewDao;
import vn.carenta.entity.Account;
import vn.carenta.entity.Car;
import vn.carenta.service.AccountService;
import vn.carenta.service.CarService;
import vn.carenta.service.ImageService;
import vn.carenta.wrapper.CarDetailsRequest;
import vn.carenta.wrapper.CarProfileWrapper;
import vn.carenta.wrapper.CarWrapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class CarServiceImpl implements CarService {
    private final ICarDao carDao;
    private final AccountService accountService;
    private final IBookingDao bookingDao;
    private final ImageService images;
    private final IReviewDao reviews;
    private final CarConverter converter;

    public CarServiceImpl(
            ICarDao carDao,
            AccountService accountService,
            IBookingDao bookingDao,
            ImageService images,
            IReviewDao reviews,
            CarConverter converter) {
        this.carDao = carDao;
        this.accountService = accountService;
        this.bookingDao = bookingDao;
        this.images = images;
        this.reviews = reviews;
        this.converter = converter;
    }

    @Override
    public List<CarWrapper> listPublicCars(
            String brand, BigDecimal maxPrice, LocalDateTime pickupAt, LocalDateTime returnAt) {
        boolean checkDates = pickupAt != null || returnAt != null;
        if (checkDates) RentalPeriod.validate(pickupAt, returnAt);

        List<CarWrapper> result = new ArrayList<>();
        for (Car car : carDao.findListedCars()) {
            if (brand != null && !brand.isBlank() && !brand.trim().equalsIgnoreCase(car.getBrand())) continue;
            if (maxPrice != null && car.getPricePerDay().compareTo(maxPrice) > 0) continue;
            if (checkDates && !available(car, pickupAt, returnAt)) continue;
            result.add(response(car, null));
        }
        return result;
    }

    private CarWrapper response(Car car, Long viewerId) {
        return converter.toWrapper(car, viewerId, reviews.getCarSummary(car.getId()));
    }

    @Override
    public CarWrapper getById(Long accountId, Long carId) {
        return response(requireVisibleCar(accountId, carId), accountId);
    }

    @Override
    public boolean isAvailable(Long accountId, Long carId, LocalDateTime pickupAt, LocalDateTime returnAt) {
        Car car = requireVisibleCar(accountId, carId);
        RentalPeriod.validate(pickupAt, returnAt);
        return available(car, pickupAt, returnAt);
    }

    private boolean available(Car car, LocalDateTime pickupAt, LocalDateTime returnAt) {
        return car.isListed() && car.getOwner() != null
                && !bookingDao.hasReservedOverlap(car.getId(), pickupAt, returnAt);
    }

    @Override
    public List<CarWrapper> listMyCars(Long accountId) {
        Account owner = accountService.requireCurrentAccount(accountId);
        List<CarWrapper> result = new ArrayList<>();
        for (Car car : carDao.findByOwnerId(owner.getId())) {
            result.add(response(car, accountId));
        }
        return result;
    }

    @Override
    public CarWrapper create(Long accountId, CarDetailsRequest request) {
        Account owner = accountService.requireCurrentAccount(accountId);
        validateDetails(accountId, request);
        Car car = converter.toEntity(request, owner);
        carDao.create(car);
        return response(car, accountId);
    }

    @Override
    public CarWrapper update(Long accountId, Long carId, CarDetailsRequest request) {
        Car car = requireOwnedCar(accountId, carId);
        validateDetails(accountId, request);
        converter.updateEntity(car, request);
        car.submitChanges();
        carDao.update(car);
        return response(car, accountId);
    }

    @Override
    public CarWrapper setVisibility(Long accountId, Long carId, boolean listed) {
        Car car = requireOwnedCar(accountId, carId);
        if (listed && car.getModeration() != Car.Moderation.APPROVED) {
            throw new ResponseStatusException(CONFLICT, "Xe cần được quản trị viên duyệt trước khi hiển thị.");
        }
        car.setListed(listed);
        carDao.update(car);
        return response(car, accountId);
    }

    private void validateDetails(Long id, CarDetailsRequest request) {
        String plate = request.getLicensePlate();
        if (plate != null && !plate.isEmpty() && !plate.replaceAll("[ .-]", "").matches("[0-9]{2}[a-zA-Z][a-zA-Z0-9]{4,7}")) {
            throw new ResponseStatusException(BAD_REQUEST, "Biển số xe không hợp lệ");
        }
        CarProfileWrapper profile = request.getProfile();
        if (profile == null) return;
        images.validateReference(profile.getCoverImageUrl(), id);
        if (profile.getPhotoUrls() != null) {
            for (String url : profile.getPhotoUrls()) images.validateReference(url, id);
        }
    }

    @Override
    public void delete(Long id, Long carId) {
        Car car = requireOwnedCar(id, carId);
        if (bookingDao.hasOpenBookings(carId)) {
            throw new ResponseStatusException(CONFLICT, "Cần xử lý các đơn đang mở trước khi xóa xe");
        }
        car.delete();
        carDao.update(car);
    }

    private Car requireOwnedCar(Long accountId, Long carId) {
        accountService.requireCurrentAccount(accountId);
        Car car = findCar(carId);
        if (!car.isOwnedBy(accountId)) {
            throw new ResponseStatusException(FORBIDDEN, "Chỉ chủ xe được sửa xe");
        }
        return car;
    }

    private Car requireVisibleCar(Long accountId, Long carId) {
        Car car = findCar(carId);
        if (!car.isListed() && !car.isOwnedBy(accountId)) {
            throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy xe");
        }
        return car;
    }

    @Override
    public Car findCar(Long id) {
        Car car = carDao.getByPk(id);
        if (car == null || car.isDeleted()) {
            throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy xe");
        }
        return car;
    }
}
