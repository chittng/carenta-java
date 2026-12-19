package vn.carenta;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockMultipartFile;
import com.jayway.jsonpath.JsonPath;

import java.util.Base64;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ImageApiTest extends ApiTest {
    private static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");

    @Test
    void uploadedImageIsPublicButOnlyUploaderCanUseItAsAvatar() throws Exception {
        String body = mvc.perform(multipart("/api/images").file("file", PNG).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String url = JsonPath.read(body, "$.url");
        mvc.perform(get(url)).andExpect(content().contentType("image/png")).andExpect(content().bytes(PNG));
        String profile = """
                {"name":"Minh","avatarUrl":"%s"}
                """.formatted(url);
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", renter.getId())
                .contentType(APPLICATION_JSON).content(profile)).andExpect(status().isBadRequest());
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", owner.getId())
                .contentType(APPLICATION_JSON).content(profile)).andExpect(jsonPath("$.avatarUrl").value(url));
    }

    @Test
    void recognizesJpegFromContent() throws Exception {
        byte[] jpeg = {(byte) 0xff, (byte) 0xd8, (byte) 0xff, (byte) 0xe0, 0, 16, 'J', 'F', 'I', 'F', 0};
        String response = mvc.perform(multipart("/api/images").file("file", jpeg).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String url = JsonPath.read(response, "$.url");
        mvc.perform(get(url)).andExpect(content().contentType("image/jpeg")).andExpect(content().bytes(jpeg));
    }

    @Test
    void rejectsEmptyFilesAndFakeImages() throws Exception {
        mvc.perform(multipart("/api/images").file("file", new byte[0]).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isBadRequest());
        var fake = new MockMultipartFile("file", "car.png", "image/png", new byte[]{1, 2, 3});
        mvc.perform(multipart("/api/images").file(fake).sessionAttr("accountId", owner.getId()))
                .andExpect(status().isUnsupportedMediaType());
        mvc.perform(get("/api/images/missing")).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @ValueSource(strings = {"http://example.com/car.png", "/api/images/missing"})
    void rejectsInvalidAvatar(String url) throws Exception {
        mvc.perform(put("/api/auth/me").sessionAttr("accountId", owner.getId()).contentType(APPLICATION_JSON)
                .content("{\"name\":\"Minh\",\"avatarUrl\":\"" + url + "\"}")).andExpect(status().isBadRequest());
    }
}
