package vn.carenta;

import org.junit.jupiter.api.Test;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminUserApiTest extends ApiTest {
    private static final String USERS = "/api/admin/users";
    private static final String PROFILE = """
            {"name":"Ngọc Lan","phone":"0901234567","city":"Huế","admin":true}
            """;

    @Test
    void guestAndOrdinaryAccountCannotManageUsers() throws Exception {
        mvc.perform(get(USERS)).andExpect(status().isUnauthorized());
        mvc.perform(get(USERS).sessionAttr("accountId", owner.getId())).andExpect(status().isForbidden());
        mvc.perform(put(USERS + "/{id}", renter.getId()).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content(PROFILE)).andExpect(status().isForbidden());
        mvc.perform(patch(USERS + "/{id}/role", owner.getId()).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"admin\":true}")).andExpect(status().isForbidden());
    }

    @Test
    void registrationAndPersonalProfileCannotGrantAdmin() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(APPLICATION_JSON).content("""
                {"name":"An","email":"an@example.com","password":"test-password","admin":true,"is_admin":true}
                """)).andExpect(status().isCreated()).andExpect(jsonPath("$.admin").value(false));
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(PROFILE)).andExpect(jsonPath("$.admin").value(false));
    }

    @Test
    void adminCanListAndUpdateContactsWithoutChangingRoleOrBio() throws Exception {
        owner.setAdmin(true);
        renter.updateProfile("Lan", null, null, "Đà Nẵng");
        mvc.perform(get(USERS).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].email").value("lan@example.com"))
                .andExpect(jsonPath("$[1].admin").value(true))
                .andExpect(jsonPath("$[*].passwordHash").isEmpty());
        mvc.perform(put(USERS + "/{id}", renter.getId()).sessionAttr("accountId", owner.getId())
                        .contentType(APPLICATION_JSON).content(PROFILE))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Ngọc Lan"))
                .andExpect(jsonPath("$.admin").value(false)).andExpect(jsonPath("$.bio").value("Đà Nẵng"));
        em.flush();
        em.clear();
        mvc.perform(get("/api/auth/me").sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.phone").value("+84901234567")).andExpect(jsonPath("$.city").value("Huế"));
    }

    @Test
    void grantingAndRevokingTakesEffectWithoutAnotherLogin() throws Exception {
        owner.setAdmin(true);
        String role = USERS + "/" + renter.getId() + "/role";
        mvc.perform(patch(role).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"admin\":true}")).andExpect(jsonPath("$.admin").value(true));
        em.flush();
        em.clear();
        mvc.perform(get(USERS).sessionAttr("accountId", renter.getId())).andExpect(status().isOk());
        mvc.perform(patch(role).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"admin\":false}")).andExpect(jsonPath("$.admin").value(false));
        em.flush();
        em.clear();
        mvc.perform(get(USERS).sessionAttr("accountId", renter.getId())).andExpect(status().isForbidden());
    }

    @Test
    void rejectsSelfDemotionMissingUserAndMissingRole() throws Exception {
        owner.setAdmin(true);
        mvc.perform(patch(USERS + "/{id}/role", owner.getId()).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"admin\":false}")).andExpect(status().isConflict());
        mvc.perform(patch(USERS + "/-1/role").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{\"admin\":true}")).andExpect(status().isNotFound());
        mvc.perform(patch(USERS + "/{id}/role", renter.getId()).sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content("{}")).andExpect(status().isBadRequest());
    }
}
