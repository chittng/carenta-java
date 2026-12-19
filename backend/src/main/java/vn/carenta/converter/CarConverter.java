package vn.carenta.converter;

import org.springframework.stereotype.Component;
import vn.carenta.entity.Account;
import vn.carenta.entity.Car;
import vn.carenta.wrapper.CarDetailsRequest;
import vn.carenta.wrapper.CarProfileWrapper;
import vn.carenta.wrapper.CarWrapper;
import vn.carenta.wrapper.ReviewSummary;

@Component
public class CarConverter {

    public Car toEntity(CarDetailsRequest request, Account owner) {
        Car car = new Car(owner, request.getBrand(), request.getModel(), request.getPricePerDay());
        updateExtras(car, request);
        return car;
    }

    public void updateEntity(Car car, CarDetailsRequest request) {
        car.updateDetails(request.getBrand(), request.getModel(), request.getPricePerDay());
        updateExtras(car, request);
    }

    private void updateExtras(Car car, CarDetailsRequest request) {
        car.updateExtras(request.getLicensePlate(), request.getAmenities());
        CarProfileWrapper profile = request.getProfile();
        if (profile == null) return;
        car.setYear(profile.getYear());
        car.setVehicleType(profile.getVehicleType());
        car.setSeats(profile.getSeats());
        car.setTransmission(profile.getTransmission());
        car.setFuel(profile.getFuel());
        car.setCity(profile.getCity());
        car.setPickupArea(profile.getPickupArea());
        car.setDescription(profile.getDescription());
        car.setRentalTerms(profile.getRentalTerms());
        car.setCoverImageUrl(profile.getCoverImageUrl());
        car.setPhotoUrls(profile.getPhotoUrls());
    }

    private CarProfileWrapper toProfile(Car car) {
        CarProfileWrapper profile = new CarProfileWrapper();
        profile.setYear(car.getYear());
        profile.setVehicleType(car.getVehicleType());
        profile.setSeats(car.getSeats());
        profile.setTransmission(car.getTransmission());
        profile.setFuel(car.getFuel());
        profile.setCity(car.getCity());
        profile.setPickupArea(car.getPickupArea());
        profile.setDescription(car.getDescription());
        profile.setRentalTerms(car.getRentalTerms());
        profile.setCoverImageUrl(car.getCoverImageUrl());
        profile.setPhotoUrls(car.getPhotoUrls());
        return profile;
    }

    public CarWrapper toWrapper(Car car, Long viewerId, ReviewSummary ratings) {
        CarWrapper wrapper = new CarWrapper();
        wrapper.setId(car.getId());
        wrapper.setBrand(car.getBrand());
        wrapper.setModel(car.getModel());
        wrapper.setPricePerDay(car.getPricePerDay());
        if (car.getOwner() != null) wrapper.setOwnerId(car.getOwner().getId());
        if (car.isOwnedBy(viewerId)) wrapper.setLicensePlate(car.getLicensePlate());
        wrapper.setListed(car.isListed());
        wrapper.setModeration(car.getModeration());
        wrapper.setProfile(toProfile(car));
        wrapper.setAmenities(car.getAmenities());
        wrapper.setReviewCount(ratings.getTotal());
        wrapper.setAverageRating(ratings.getAverageRating());
        return wrapper;
    }
}
