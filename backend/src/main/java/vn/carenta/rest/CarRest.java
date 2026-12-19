package vn.carenta.rest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.SessionAttribute;
import vn.carenta.wrapper.CarDetailsRequest;
import vn.carenta.wrapper.CarVisibilityRequest;
import vn.carenta.wrapper.CarWrapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface CarRest {

    @GetMapping
    ResponseEntity<List<CarWrapper>> listPublicCars(
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) @PositiveOrZero BigDecimal maxPrice,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime pickupAt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime returnAt);

    @GetMapping("/{id}")
    ResponseEntity<CarWrapper> getById(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @GetMapping("/{id}/availability")
    ResponseEntity<Map<String, Boolean>> getAvailability(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime pickupAt,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime returnAt);

    @GetMapping("/mine")
    ResponseEntity<List<CarWrapper>> listMyCars(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PostMapping
    ResponseEntity<CarWrapper> create(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @Valid @RequestBody CarDetailsRequest request);

    @PutMapping("/{id}")
    ResponseEntity<CarWrapper> update(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody CarDetailsRequest request);

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id);

    @PatchMapping("/{id}/visibility")
    ResponseEntity<CarWrapper> setVisibility(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody CarVisibilityRequest request);
}
