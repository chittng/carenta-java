package vn.carenta;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthApiTest extends ApiTest {
    private static final String REGISTER = """
            {"name":" Hoa ","email":"Hoa@example.com","password":"first-pass"}
            """;
    private static final String LOGIN = """
            {"email":"hoa@example.com","password":"first-pass"}
            """;

    private MockHttpSession registerAndLogin() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(APPLICATION_JSON).content(REGISTER))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("hoa@example.com"))
                .andExpect(jsonPath("$.name").value("Hoa"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        return (MockHttpSession) mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
    }

    @Test
    void loginReplacesOldSessionAndLogoutEndsAccess() throws Exception {
        MockHttpSession old = registerAndLogin();
        MockHttpSession session = (MockHttpSession) mvc.perform(post("/api/auth/login")
                        .session(old).contentType(APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
        assertTrue(old.isInvalid());
        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(jsonPath("$.email").value("hoa@example.com"));
        mvc.perform(post("/api/auth/logout").session(session)).andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").sessionAttr("accountId", -1L)).andExpect(status().isUnauthorized());
    }

    @Test
    void unknownEmailWrongPasswordAndDuplicateRegistration() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isUnauthorized());
        registerAndLogin();
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON).content(LOGIN.replace("first", "wrong")))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/register").contentType(APPLICATION_JSON).content(REGISTER))
                .andExpect(status().isConflict());
    }

    @Test
    void passwordChangeRequiresCorrectPasswordAndInvalidatesSession() throws Exception {
        var session = registerAndLogin();
        String body = """
                {"currentPassword":"first-pass","newPassword":"second-pass"}
                """;
        mvc.perform(post("/api/auth/change-password").session(session).contentType(APPLICATION_JSON)
                .content(body.replace("first", "wrong"))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/change-password").session(session).contentType(APPLICATION_JSON)
                .content(body.replace("second", "first"))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/change-password").session(session).contentType(APPLICATION_JSON)
                .content(body)).andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON).content(LOGIN.replace("first", "second")))
                .andExpect(status().isOk());
    }

    @Test
    void phoneIsNormalizedUniqueAndCanBeRemoved() throws Exception {
        String profile = """
                {"name":"Lan","phone":"0901234567"}
                """;
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(profile.replace("0901234567", "123")))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(profile))
                .andExpect(jsonPath("$.phone").value("+84901234567"));
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(profile.replace("090", "+8490")))
                .andExpect(status().isOk());
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content(profile)).andExpect(status().isConflict());
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content("{\"name\":\"Lan\"}"))
                .andExpect(jsonPath("$.phone").value("+84901234567"));
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(profile.replace("0901234567", "")))
                .andExpect(jsonPath("$.phone").isEmpty());
    }
}
