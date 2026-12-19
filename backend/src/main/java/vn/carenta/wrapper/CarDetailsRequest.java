package vn.carenta.wrapper;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public class CarDetailsRequest {
    @NotBlank @Size(max = 255)
    private String brand;

    @NotBlank @Size(max = 255)
    private String model;

    @NotNull @Positive @Digits(integer = 12, fraction = 0)
    private BigDecimal pricePerDay;

    @Valid
    private CarProfileWrapper profile;

    @Pattern(regexp = "|[A-Za-z0-9 .-]{5,20}")
    private String licensePlate;

    @Size(max = 30)
    private List<@NotBlank @Size(max = 80) String> amenities;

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
}
