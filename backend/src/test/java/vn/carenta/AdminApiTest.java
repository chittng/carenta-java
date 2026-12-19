package vn.carenta;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.ResultActions;
import vn.carenta.entity.Account;
import vn.carenta.entity.Booking;
import vn.carenta.entity.Car;
import vn.carenta.entity.Review;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminApiTest extends ApiTest {
    @Autowired PasswordEncoder encoder;
    private Long adminId;

    @BeforeEach
    void createAdmin() {
        Account admin = new Account("Admin", "admin@example.com", "unused");
        admin.setAdmin(true);
        em.persist(admin);
        adminId = admin.getId();
    }

    private ResultActions lock(Long userId, boolean locked) throws Exception {
        return mvc.perform(patch("/api/admin/users/{id}/lock", userId).sessionAttr("accountId", adminId)
                .contentType(APPLICATION_JSON).content("{\"locked\":" + locked + "}"));
    }

    private ResultActions cancel(Booking ride) throws Exception {
        return mvc.perform(patch("/api/admin/bookings/{id}/cancel", ride.getId()).sessionAttr("accountId", adminId));
    }

    @Test
    void adminActionsRejectGuestsAndOrdinaryUsers() throws Exception {
        for (String group : new String[]{"cars", "bookings", "payments", "reviews"}) {
            String url = "/api/admin/" + group;
            mvc.perform(get(url)).andExpect(status().isUnauthorized());
            mvc.perform(get(url).sessionAttr("accountId", renter.getId())).andExpect(status().isForbidden());
        }
        for (String path : new String[]{"cars/1/approve", "cars/1/hide", "bookings/1/cancel"}) {
            mvc.perform(patch("/api/admin/" + path).sessionAttr("accountId", owner.getId()))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(delete("/api/admin/reviews/1").sessionAttr("accountId", owner.getId()))
                .andExpect(status().isForbidden());
        mvc.perform(patch("/api/admin/users/1/lock").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content("{\"locked\":true}")).andExpect(status().isForbidden());
    }

    @Test
    void lockingOwnerBlocksSessionsLoginAndPublicListingsUntilUnlocked() throws Exception {
        owner.replacePassword(encoder.encode("owner-password"));
        lock(adminId, true).andExpect(status().isConflict());
        lock(owner.getId(), true).andExpect(jsonPath("$.locked").value(true));
        mvc.perform(get("/api/auth/me").sessionAttr("accountId", owner.getId())).andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                .content("{\"email\":\"minh@example.com\",\"password\":\"owner-password\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/cars")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars/{id}", car.getId())).andExpect(status().isNotFound());
        mvc.perform(patch("/api/admin/users/{id}/role", owner.getId()).sessionAttr("accountId", adminId)
                .contentType(APPLICATION_JSON).content("{\"admin\":true}")).andExpect(status().isConflict());
        lock(owner.getId(), false).andExpect(jsonPath("$.locked").value(false));
        mvc.perform(get("/api/cars")).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void activeTripRequiresBothParticipantsAndLockedRenterCannotStart() throws Exception {
        var ride = booking(now.minusHours(1), now.plusHours(1));
        ride.approve();
        lock(renter.getId(), true).andExpect(status().isOk());
        mvc.perform(patch("/api/bookings/{id}/start", ride.getId()).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isConflict());
        lock(renter.getId(), false).andExpect(status().isOk());
        ride.start(now);
        lock(owner.getId(), true).andExpect(status().isConflict());
        ride.returnCar(now);
        lock(renter.getId(), true).andExpect(status().isConflict());
        ride.complete(now);
        lock(renter.getId(), true).andExpect(status().isOk());
    }

    @Test
    void adminCanSeeLegacyCarsWithoutAnOwner() throws Exception {
        em.createQuery("update Car c set c.owner = null where c.id = :id")
                .setParameter("id", car.getId()).executeUpdate();
        em.clear();
        mvc.perform(get("/api/admin/cars").sessionAttr("accountId", adminId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].ownerName").isEmpty())
                .andExpect(jsonPath("$[0].model").value("City"));
    }

    @Test
    void moderationControlsSearchDetailsAndOwnerVisibility() throws Exception {
        String body = """
                {"brand":"MG","model":"ZS","pricePerDay":820000,"licensePlate":"30A12345"}
                """;
        String url = mvc.perform(post("/api/cars").sessionAttr("accountId", owner.getId())
                        .contentType(APPLICATION_JSON).content(body)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.listed").value(false)).andReturn().getResponse().getHeader("Location");
        String adminPath = "/api/admin" + url.substring(4);
        mvc.perform(get("/api/admin/cars").sessionAttr("accountId", adminId))
                .andExpect(jsonPath("$[0].moderation").value("PENDING"))
                .andExpect(jsonPath("$[0].ownerName").value("Minh"))
                .andExpect(jsonPath("$[0].licensePlate").value("30A12345"));
        mvc.perform(get("/api/cars?brand=MG")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(patch(adminPath + "/approve").sessionAttr("accountId", adminId)).andExpect(status().isNoContent());
        mvc.perform(get(url)).andExpect(jsonPath("$.listed").value(true)).andExpect(jsonPath("$.licensePlate").isEmpty());
        mvc.perform(put(url).sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON).content(body))
                .andExpect(jsonPath("$.moderation").value("PENDING"));
        mvc.perform(patch(adminPath + "/hide").sessionAttr("accountId", adminId)).andExpect(status().isNoContent());
        mvc.perform(put(url).sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON).content(body))
                .andExpect(jsonPath("$.moderation").value("HIDDEN"));
        mvc.perform(patch(url + "/visibility").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"listed\":true}")).andExpect(status().isConflict());
        mvc.perform(get(url)).andExpect(status().isNotFound());
        mvc.perform(patch(adminPath + "/approve").sessionAttr("accountId", adminId)).andExpect(status().isNoContent());
        mvc.perform(patch(url + "/visibility").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"listed\":true}")).andExpect(status().isOk());
    }

    @Test
    void hiddenCarsAndLockedRentersCannotReceiveNewApprovals() throws Exception {
        var ride = booking(now.plusDays(1), now.plusDays(2));
        String path = "/api/bookings/" + ride.getId() + "/status";
        car.setModeration(Car.Moderation.HIDDEN);
        mvc.perform(patch(path).sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\"}")).andExpect(status().isConflict());
        car.setModeration(Car.Moderation.APPROVED);
        renter.setLocked(true);
        mvc.perform(patch(path).sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\"}")).andExpect(status().isConflict());
    }

    @Test
    void adminCancellationReturnsDepositOnlyOnceAndRecordsActor() throws Exception {
        var ride = booking(now.plusDays(1), now.plusDays(2));
        ride.approve();
        mvc.perform(post("/api/bookings/{id}/payments", ride.getId()).sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content("{\"kind\":\"DEPOSIT\"}")).andExpect(status().isOk());
        cancel(ride).andExpect(status().isNoContent());
        cancel(ride).andExpect(status().isNoContent());
        mvc.perform(get("/api/admin/bookings").sessionAttr("accountId", adminId))
                .andExpect(jsonPath("$[0].status").value("CANCELLED"))
                .andExpect(jsonPath("$[0].cancelledByAdmin").value(true))
                .andExpect(jsonPath("$[0].ownerName").value("Minh"));
        mvc.perform(get("/api/admin/payments").sessionAttr("accountId", adminId))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].bookingId").value(ride.getId().intValue()))
                .andExpect(jsonPath("$[0].kind").value("REFUND"))
                .andExpect(jsonPath("$[0].amount").value(225000));
        cancel(booking(now.plusDays(3), now.plusDays(4))).andExpect(status().isNoContent());
        var active = booking(now.minusDays(1), now.plusDays(1));
        active.start(now);
        cancel(active).andExpect(status().isConflict());
    }

    @Test
    void removedReviewNoLongerCountsButTripCannotBeReviewedAgain() throws Exception {
        var ride = booking(now.minusDays(2), now.minusDays(1));
        ride.complete(now);
        var review = new Review(ride, 5, 4, "Test", now);
        em.persist(review);
        mvc.perform(get("/api/admin/reviews").sessionAttr("accountId", adminId))
                .andExpect(jsonPath("$[0].carName").value("Honda City"));
        String path = "/api/admin/reviews/" + review.getId();
        mvc.perform(delete(path).sessionAttr("accountId", adminId)).andExpect(status().isNoContent());
        mvc.perform(delete(path).sessionAttr("accountId", adminId)).andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/reviews").sessionAttr("accountId", adminId)).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars/{id}/reviews", car.getId())).andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(get("/api/owners/{id}/reviews", owner.getId())).andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(post("/api/bookings/{id}/review", ride.getId()).sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content("{\"carRating\":5,\"ownerRating\":5}")).andExpect(status().isConflict());
    }

    @Test
    void missingOrDeletedResourcesAreNotFound() throws Exception {
        car.delete();
        mvc.perform(patch("/api/admin/cars/{id}/approve", car.getId()).sessionAttr("accountId", adminId))
                .andExpect(status().isNotFound());
        mvc.perform(patch("/api/admin/cars/-1/hide").sessionAttr("accountId", adminId)).andExpect(status().isNotFound());
        mvc.perform(patch("/api/admin/bookings/-1/cancel").sessionAttr("accountId", adminId)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/admin/reviews/-1").sessionAttr("accountId", adminId)).andExpect(status().isNotFound());
    }
}
