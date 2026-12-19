package vn.carenta;

import org.junit.jupiter.api.Test;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ReviewApiTest extends ApiTest {
    private static final String REVIEW = """
            {"carRating":5,"ownerRating":4,"comment":"Xe sạch."}
            """;

    @Test
    void onlyRenterCanReviewOnceAfterCompletion() throws Exception {
        var ride = booking(now.minusDays(2), now.minusDays(1));
        String path = "/api/bookings/" + ride.getId();
        mvc.perform(post(path + "/review").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(REVIEW)).andExpect(status().isConflict());
        ride.approve();
        ride.start(ride.getPickupAt());
        ride.returnCar(ride.getReturnAt());
        ride.complete(now);
        mvc.perform(post(path + "/review").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content(REVIEW)).andExpect(status().isForbidden());
        mvc.perform(get(path).sessionAttr("accountId", renter.getId())).andExpect(jsonPath("$.reviewed").value(false));
        mvc.perform(post(path + "/review").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(REVIEW)).andExpect(status().isCreated());
        mvc.perform(get(path).sessionAttr("accountId", renter.getId())).andExpect(jsonPath("$.reviewed").value(true));
        mvc.perform(post(path + "/review").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(REVIEW)).andExpect(status().isConflict());

        String reviews = "/api/cars/" + car.getId() + "/reviews";
        mvc.perform(get(reviews).param("size", "1"))
                .andExpect(jsonPath("$.averageRating").value(5.0))
                .andExpect(jsonPath("$.items[0].comment").value("Xe sạch."));
        mvc.perform(get(reviews).param("size", "1").param("page", "1"))
                .andExpect(jsonPath("$.total").value(1)).andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(get("/api/owners/{id}/reviews", owner.getId()))
                .andExpect(jsonPath("$.averageRating").value(4.0));
        mvc.perform(get("/api/cars")).andExpect(jsonPath("$[0].reviewCount").value(1));
        mvc.perform(delete("/api/cars/{id}", car.getId()).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isNoContent());
        mvc.perform(get(path).sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.status").value("COMPLETED"));
    }

    @Test
    void rejectsInvalidRatingAndPageSize() throws Exception {
        var ride = booking(now.minusDays(2), now.minusDays(1));
        for (String rating : new String[]{"6", "4.5"}) {
            mvc.perform(post("/api/bookings/{id}/review", ride.getId()).sessionAttr("accountId", renter.getId())
                    .contentType(APPLICATION_JSON).content(REVIEW.replace("5", rating)))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(get("/api/cars/{id}/reviews", car.getId()).param("size", "0")).andExpect(status().isBadRequest());
    }
}
