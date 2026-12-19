package vn.carenta.rest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.ReviewRequest;
import vn.carenta.wrapper.ReviewSummary;
import vn.carenta.wrapper.ReviewWrapper;

public interface ReviewRest {

    @PostMapping("/bookings/{id}/review")
    ResponseEntity<ReviewWrapper> create(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody ReviewRequest body);

    @GetMapping("/cars/{id}/reviews")
    ResponseEntity<ReviewSummary> car(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") @Min(0) @Max(1000000) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size);

    @GetMapping("/owners/{id}/reviews")
    ResponseEntity<ReviewSummary> owner(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") @Min(0) @Max(1000000) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size);
}
