package vn.carenta.wrapper;

import vn.carenta.entity.Car;

import java.math.BigDecimal;
import java.util.List;

public class CarWrapper {
    private Long id;
    private String brand;
    private String model;
    private BigDecimal pricePerDay;
    private Long ownerId;
    private boolean listed;
    private Car.Moderation moderation;
    private String ownerName;
    private boolean ownerLocked;

    public Car.Moderation getModeration() { return moderation; }
    public void setModeration(Car.Moderation moderation) { this.moderation = moderation; }
    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public boolean isOwnerLocked() { return ownerLocked; }
    public void setOwnerLocked(boolean ownerLocked) { this.ownerLocked = ownerLocked; }
    private CarProfileWrapper profile;
    private String licensePlate;
    private List<String> amenities;
    private long reviewCount;
    private Double averageRating;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public BigDecimal getPricePerDay() {
        return pricePerDay;
    }

    public void setPricePerDay(BigDecimal pricePerDay) {
        this.pricePerDay = pricePerDay;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public boolean isListed() {
        return listed;
    }

    public void setListed(boolean listed) {
        this.listed = listed;
    }

    public CarProfileWrapper getProfile() {
        return profile;
    }

    public void setProfile(CarProfileWrapper profile) {
        this.profile = profile;
    }

    public String getLicensePlate() {
        return licensePlate;
    }

    public void setLicensePlate(String licensePlate) {
        this.licensePlate = licensePlate;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    public void setAmenities(List<String> amenities) {
        this.amenities = amenities;
    }

    public long getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(long reviewCount) {
        this.reviewCount = reviewCount;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }
}
