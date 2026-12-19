package vn.carenta.service.impl;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

class RentalPeriodTest {
    @ParameterizedTest
    @ValueSource(strings = {"0999-12-01T10:00", "+10000-01-01T10:00", "2099-01-01T10:00:01", "2099-01-01T10:00:00.001"})
    void rejectsUnsupportedYearsAndSubMinutePrecision(String value) {
        LocalDateTime pickup = LocalDateTime.parse(value);
        var error = assertThrows(ResponseStatusException.class, () -> RentalPeriod.validate(pickup, pickup.plusDays(1)));
        assertEquals(BAD_REQUEST, error.getStatusCode());
    }
}
