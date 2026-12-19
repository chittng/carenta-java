package vn.carenta.service.impl;

import org.junit.jupiter.api.Test;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.dao.IImageDao;
import vn.carenta.entity.Account;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.mockito.Mockito.*;

class ImageServiceImplTest {
    @Test
    void unreadableUploadReturnsBadRequestWithoutSaving() throws IOException {
        IImageDao images = mock(IImageDao.class);
        ImageServiceImpl service = new ImageServiceImpl(images);
        MultipartFile file = mock(MultipartFile.class);
        when(file.getBytes()).thenThrow(new IOException());
        Account user = new Account("Lan", "lan@example.com", "unused");

        var error = assertThrows(ResponseStatusException.class, () -> service.upload(user, file));

        assertEquals(BAD_REQUEST, error.getStatusCode());
        verifyNoInteractions(images);
    }
}
