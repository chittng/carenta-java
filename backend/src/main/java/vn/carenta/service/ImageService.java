package vn.carenta.service;

import org.springframework.web.multipart.MultipartFile;
import vn.carenta.entity.Account;

import java.io.IOException;

public interface ImageService {

    String upload(Account account, MultipartFile file);

    String imageType(byte[] bytes) throws IOException;

    byte[] readPublic(String id);

    void validateReference(String url, Long accountId);
}
