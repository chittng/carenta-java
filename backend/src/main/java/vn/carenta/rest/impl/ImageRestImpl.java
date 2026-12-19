package vn.carenta.rest.impl;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vn.carenta.rest.ImageRest;
import vn.carenta.service.AccountService;
import vn.carenta.service.ImageService;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
public class ImageRestImpl implements ImageRest {
    private final AccountService accounts;
    private final ImageService images;

    public ImageRestImpl(AccountService accounts, ImageService images) {
        this.accounts = accounts;
        this.images = images;
    }

    @Override
    public ResponseEntity<Map<String, String>> upload(Long accountId, MultipartFile file) {
        String url = images.upload(accounts.requireCurrentAccount(accountId), file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("url", url));
    }

    @Override
    public ResponseEntity<byte[]> read(String id) throws IOException {
        byte[] bytes = images.readPublic(id);
        MediaType type = "image/png".equals(images.imageType(bytes)) ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(type).body(bytes);
    }
}
