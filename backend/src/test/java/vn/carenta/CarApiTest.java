package vn.carenta;

import org.junit.jupiter.api.Test;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CarApiTest extends ApiTest {
    private static final String DETAILS = """
            {"brand":"MG","model":"ZS","pricePerDay":820000,"licensePlate":"30a-123.45",
             "amenities":["GPS","USB","GPS"],"profile":{"seats":5,
             "coverImageUrl":"https://example.com/car.jpg","photoUrls":["https://example.com/side.jpg"]}}
            """;

    @Test
    void onlyOwnerSeesPlateAndEditingPriceKeepsProfile() throws Exception {
        String url = mvc.perform(post("/api/cars").sessionAttr("accountId", owner.getId())
                        .contentType(APPLICATION_JSON).content(DETAILS))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.licensePlate").value("30A12345"))
                .andExpect(jsonPath("$.profile.photoUrls[0]").value("https://example.com/side.jpg"))
                .andReturn().getResponse().getHeader("Location");
        mvc.perform(get(url)).andExpect(status().isNotFound());
        mvc.perform(get(url).sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$.moderation").value("PENDING"));
        mvc.perform(put(url).sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                        .content("{\"brand\":\"MG\",\"model\":\"ZS\",\"pricePerDay\":850000}"))
                .andExpect(jsonPath("$.pricePerDay").value(850000))
                .andExpect(jsonPath("$.amenities.length()").value(2))
                .andExpect(jsonPath("$.profile.seats").value(5));
    }

    @Test
    void rejectsInvalidOrDuplicatePlate() throws Exception {
        mvc.perform(post("/api/cars").sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                .content(DETAILS.replace("30a-123.45", "invalid"))).andExpect(status().isBadRequest());
        car.updateExtras("30A12345", null);
        em.flush();
        mvc.perform(post("/api/cars").sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                .content(DETAILS)).andExpect(status().isConflict());
    }

    @Test
    void ownerCanClearPlateAndEditProfileWithoutPhotos() throws Exception {
        car.updateExtras("30A12345", null);
        String edit = """
                {"brand":"Honda","model":"City","pricePerDay":750000,"licensePlate":"","profile":{"seats":5}}
                """;
        mvc.perform(put("/api/cars/{id}", car.getId()).sessionAttr("accountId", owner.getId())
                        .contentType(APPLICATION_JSON).content(edit))
                .andExpect(status().isOk()).andExpect(jsonPath("$.licensePlate").isEmpty())
                .andExpect(jsonPath("$.profile.seats").value(5));
    }

    @Test
    void hiddenCarRemainsAccessibleToOwnerUntilDeleted() throws Exception {
        String url = "/api/cars/" + car.getId();
        mvc.perform(delete(url).sessionAttr("accountId", renter.getId())).andExpect(status().isForbidden());
        mvc.perform(patch(url + "/visibility").sessionAttr("accountId", owner.getId())
                        .contentType(APPLICATION_JSON).content("{\"listed\":false}"))
                .andExpect(jsonPath("$.listed").value(false));
        mvc.perform(get(url)).andExpect(status().isNotFound());
        mvc.perform(get(url + "/reviews")).andExpect(status().isNotFound());
        mvc.perform(get(url).sessionAttr("accountId", owner.getId())).andExpect(status().isOk());
        mvc.perform(get(url + "/availability").sessionAttr("accountId", owner.getId())
                        .param("pickupAt", now.plusDays(1).toString()).param("returnAt", now.plusDays(2).toString()))
                .andExpect(jsonPath("$.available").value(false));
        mvc.perform(get("/api/cars/mine").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$[0].listed").value(false));
        mvc.perform(delete(url).sessionAttr("accountId", owner.getId())).andExpect(status().isNoContent());
        mvc.perform(get(url).sessionAttr("accountId", owner.getId())).andExpect(status().isNotFound());
        mvc.perform(get("/api/cars/mine").sessionAttr("accountId", owner.getId())).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars/-1")).andExpect(status().isNotFound());
    }

    @Test
    void publicSearchMatchesBrandAndIncludesMaximumPrice() throws Exception {
        mvc.perform(get("/api/cars").param("brand", " hOnDa ").param("maxPrice", "750000"))
                .andExpect(jsonPath("$[0].model").value("City"));
        mvc.perform(get("/api/cars").param("brand", "Toyota")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars").param("maxPrice", "749999")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars").param("brand", " ")).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void reservationBlocksOverlapButAllowsPickupAtReturnTime() throws Exception {
        var start = now.plusDays(1);
        var end = start.plusHours(4);
        booking(start, end).approve();
        mvc.perform(get("/api/cars/{id}/availability", car.getId())
                        .param("pickupAt", start.toString()).param("returnAt", end.toString()))
                .andExpect(jsonPath("$.available").value(false));
        mvc.perform(get("/api/cars").param("pickupAt", start.toString()).param("returnAt", end.toString()))
                .andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/cars").param("pickupAt", end.toString()).param("returnAt", end.plusHours(2).toString()))
                .andExpect(jsonPath("$[0].model").value("City"));
        mvc.perform(get("/api/cars").param("pickupAt", start.toString())).andExpect(status().isBadRequest());
        mvc.perform(get("/api/cars").param("returnAt", end.toString())).andExpect(status().isBadRequest());
    }
}
