package vn.carenta.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Entity
@Table(name = "cars")
public class Car {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private Account owner;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String model;

    @Column(name = "price_per_day", nullable = false, precision = 12, scale = 0)
    private BigDecimal pricePerDay;

    @Column(nullable = false)
    private boolean listed = true;

    public enum Moderation { PENDING, APPROVED, HIDDEN }

    // Xe có sẵn và xe mẫu giữ trạng thái đã duyệt. Xe tạo qua ứng dụng phải chờ duyệt.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(16) default 'APPROVED'")
    private Moderation moderation = Moderation.PENDING;

    @Column(name = "model_year")
    private Integer year;

    @Column(name = "vehicle_type", length = 40)
    private String vehicleType;

    private Integer seats;

    @Column(length = 40)
    private String transmission;

    @Column(length = 40)
    private String fuel;

    @Column(length = 120)
    private String city;

    @Column(name = "pickup_area", length = 120)
    private String pickupArea;

    @Column(length = 2000)
    private String description;

    @Column(name = "rental_terms", length = 2000)
    private String rentalTerms;

    @Column(name = "cover_image_url", length = 2048)
    private String coverImageUrl;

    @ElementCollection
    @CollectionTable(name = "car_photos", joinColumns = @JoinColumn(name = "car_id"))
    @OrderColumn(name = "photo_order")
    @Column(name = "image_url", nullable = false, length = 2048)
    private List<String> photoUrls = new ArrayList<>();

    @Column(length = 20, unique = true)
    private String licensePlate;

    @Column(nullable = false)
    private boolean deleted;

    @ElementCollection
    @CollectionTable(name = "car_amenities", joinColumns = @JoinColumn(name = "car_id"))
    @OrderColumn(name = "amenity_order")
    @Column(name = "amenity", length = 80, nullable = false)
    private List<String> amenities = new ArrayList<>();

    protected Car() {
    }

    public Car(Account owner, String brand, String model, BigDecimal pricePerDay) {
        this.owner = Objects.requireNonNull(owner);
        updateDetails(brand, model, pricePerDay);
    }

    public void updateDetails(String brand, String model, BigDecimal pricePerDay) {
        this.brand = brand.strip();
        this.model = model.strip();
        this.pricePerDay = pricePerDay;
    }

    public void updateExtras(String plate, List<String> items) {
        if (plate != null) {
            licensePlate = optionalText(plate.toUpperCase(Locale.ROOT).replaceAll("[ .-]", ""));
        }
        if (items != null) {
            amenities.clear();
            for (String item : items) {
                String value = item.trim();
                if (!amenities.contains(value)) amenities.add(value);
            }
        }
    }

    public String getLicensePlate() { return licensePlate; }
    public List<String> getAmenities() { return List.copyOf(amenities); }
    public boolean isDeleted() { return deleted; }

    public void delete() {
        deleted = true;
        listed = false;
        licensePlate = null;
    }

    private static String optionalText(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    public Long getId() {
        return id;
    }

    public Account getOwner() {
        return owner;
    }

    public boolean isOwnedBy(Long accountId) {
        return owner != null && owner.getId().equals(accountId);
    }

    public boolean isListed() {
        return listed && moderation == Moderation.APPROVED && (owner == null || !owner.isLocked());
    }

    public Moderation getModeration() { return moderation; }
    public void setModeration(Moderation moderation) { this.moderation = moderation; }

    public void submitChanges() {
        if (moderation == Moderation.APPROVED) moderation = Moderation.PENDING;
    }

    public void setListed(boolean listed) {
        this.listed = listed;
    }

    public String getBrand() {
        return brand;
    }

    public String getModel() {
        return model;
    }

    public BigDecimal getPricePerDay() {
        return pricePerDay;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(String vehicleType) {
        this.vehicleType = optionalText(vehicleType);
    }

    public Integer getSeats() {
        return seats;
    }

    public void setSeats(Integer seats) {
        this.seats = seats;
    }

    public String getTransmission() {
        return transmission;
    }

    public void setTransmission(String transmission) {
        this.transmission = optionalText(transmission);
    }

    public String getFuel() {
        return fuel;
    }

    public void setFuel(String fuel) {
        this.fuel = optionalText(fuel);
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = optionalText(city);
    }

    public String getPickupArea() {
        return pickupArea;
    }

    public void setPickupArea(String pickupArea) {
        this.pickupArea = optionalText(pickupArea);
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = optionalText(description);
    }

    public String getRentalTerms() {
        return rentalTerms;
    }

    public void setRentalTerms(String rentalTerms) {
        this.rentalTerms = optionalText(rentalTerms);
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    public List<String> getPhotoUrls() {
        return List.copyOf(photoUrls);
    }

    public void setPhotoUrls(List<String> urls) {
        photoUrls.clear();
        if (urls != null) photoUrls.addAll(urls);
    }
}
