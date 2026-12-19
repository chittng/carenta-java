package vn.carenta;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;
import vn.carenta.entity.Account;
import vn.carenta.entity.Booking;

import java.time.LocalDateTime;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class BookingApiTest extends ApiTest {
    private ResultActions request(Account user, LocalDateTime start, LocalDateTime end) throws Exception {
        String body = """
                {"carId":%d,"pickupAt":"%s","returnAt":"%s"}
                """.formatted(car.getId(), start, end);
        return mvc.perform(post("/api/bookings").sessionAttr("accountId", user.getId())
                .contentType(APPLICATION_JSON).content(body));
    }

    private ResultActions decide(Booking booking, Account user, String status) throws Exception {
        return mvc.perform(patch("/api/bookings/{id}/status", booking.getId()).sessionAttr("accountId", user.getId())
                .contentType(APPLICATION_JSON).content("{\"status\":\"" + status + "\"}"));
    }

    @Test
    void roundsPartialDayUpAndShowsOrderToBothParties() throws Exception {
        var start = now.plusDays(1);
        request(renter, start, start.plusHours(26)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.rentalDays").value(2))
                .andExpect(jsonPath("$.totalPrice").value(1500000))
                .andExpect(jsonPath("$.status").value("PENDING"));
        mvc.perform(get("/api/bookings/received").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$[0].renterName").value("Lan"));
        mvc.perform(get("/api/bookings/mine").sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$[0].carModel").value("City"));
        mvc.perform(get("/api/bookings/mine").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$").isEmpty());
        mvc.perform(delete("/api/cars/{id}", car.getId()).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isConflict());
    }

    @Test
    void requiresFutureOrderedDatesAndVisibleCarFromAnotherOwner() throws Exception {
        var start = now.plusDays(1);
        var end = start.plusDays(1);
        request(renter, now.minusDays(1), end).andExpect(status().isBadRequest());
        request(renter, start, start).andExpect(status().isBadRequest());
        request(owner, start, end).andExpect(status().isConflict());
        car.setListed(false);
        request(renter, start, end).andExpect(status().isNotFound());
    }

    @Test
    void legacyCarWithoutOwnerCannotBeBooked() throws Exception {
        // Bản cũ có xe mặc định chưa gắn với tài khoản nào.
        em.createQuery("update Car c set c.owner = null where c.id = :id")
                .setParameter("id", car.getId()).executeUpdate();
        em.refresh(car);
        var start = now.plusDays(1);
        var end = start.plusHours(3);
        mvc.perform(get("/api/cars/{id}/availability", car.getId())
                        .param("pickupAt", start.toString()).param("returnAt", end.toString()))
                .andExpect(jsonPath("$.available").value(false));
        request(renter, start, end).andExpect(status().isConflict());
    }

    @Test
    void onlyApprovalReservesThePeriod() throws Exception {
        var start = now.plusDays(1);
        var end = start.plusDays(1);
        var first = booking(start, end);
        var second = booking(start, end);
        decide(first, renter, "APPROVED").andExpect(status().isForbidden());
        decide(first, owner, "CANCELLED").andExpect(status().isBadRequest());
        decide(first, owner, "APPROVED").andExpect(jsonPath("$.status").value("APPROVED"));
        decide(first, owner, "APPROVED").andExpect(status().isOk());
        decide(first, owner, "REJECTED").andExpect(status().isConflict());
        decide(second, owner, "APPROVED").andExpect(status().isConflict());
        decide(second, owner, "REJECTED").andExpect(jsonPath("$.status").value("REJECTED"));
        request(renter, start, end).andExpect(status().isConflict());
    }

    @Test
    void onlyRenterCanCancelPendingRequest() throws Exception {
        var pending = booking(now.plusDays(1), now.plusDays(2));
        String path = "/api/bookings/" + pending.getId() + "/cancel";
        mvc.perform(patch(path).sessionAttr("accountId", owner.getId())).andExpect(status().isForbidden());
        mvc.perform(patch(path).sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void afterPickupOwnerCannotApproveAndRenterCannotCancel() throws Exception {
        var late = booking(now.minusHours(1), now.plusHours(2));
        decide(late, owner, "APPROVED").andExpect(status().isConflict());
        late.approve();
        mvc.perform(patch("/api/bookings/{id}/cancel", late.getId()).sessionAttr("accountId", renter.getId()))
                .andExpect(status().isConflict());
    }

    @Test
    void deniesAccessToNonParticipants() throws Exception {
        Account other = new Account("An", "an@example.com", "unused");
        em.persist(other);
        var pending = booking(now.plusDays(1), now.plusDays(2));
        mvc.perform(get("/api/bookings/{id}", pending.getId()).sessionAttr("accountId", other.getId()))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/bookings/-1").sessionAttr("accountId", owner.getId()))
                .andExpect(status().isNotFound());
    }

    @Test
    void handoverRequiresApprovalPaymentAndCorrectPeriod() throws Exception {
        var ride = booking(now.minusHours(1), now.plusHours(2));
        String path = "/api/bookings/" + ride.getId();
        mvc.perform(patch(path + "/start").sessionAttr("accountId", owner.getId())).andExpect(status().isConflict());
        ride.approve();
        mvc.perform(patch(path + "/start").sessionAttr("accountId", owner.getId())).andExpect(status().isConflict());
        mvc.perform(patch(path + "/return").sessionAttr("accountId", renter.getId())).andExpect(status().isConflict());
        var future = booking(now.plusDays(1), now.plusDays(2));
        future.approve();
        mvc.perform(patch("/api/bookings/{id}/start", future.getId()).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isConflict());
        var expired = booking(now.minusDays(2), now.minusDays(1));
        expired.approve();
        mvc.perform(patch("/api/bookings/{id}/start", expired.getId()).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isConflict());
    }

    @Test
    void handoverMustWaitForPreviousReturnThenRenterReturnsAndOwnerCompletes() throws Exception {
        var previous = booking(now.minusDays(2), now.minusDays(1));
        previous.approve();
        previous.start(now.minusDays(2));
        var ride = booking(now.minusHours(1), now.plusHours(2));
        ride.approve();
        String path = "/api/bookings/" + ride.getId();
        mvc.perform(post(path + "/payments").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content("{\"kind\":\"PAYMENT\"}")).andExpect(status().isOk());
        mvc.perform(patch(path + "/start").sessionAttr("accountId", owner.getId())).andExpect(status().isConflict());
        previous.returnCar(now);
        mvc.perform(patch(path + "/start").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
        mvc.perform(patch(path + "/cancel").sessionAttr("accountId", renter.getId())).andExpect(status().isConflict());
        mvc.perform(patch(path + "/complete").sessionAttr("accountId", owner.getId())).andExpect(status().isConflict());
        mvc.perform(patch(path + "/return").sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.status").value("RETURNED"));
        mvc.perform(patch(path + "/complete").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$.status").value("COMPLETED"));
    }
}
