package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.dao.IImageDao;
import vn.carenta.entity.Account;
import vn.carenta.entity.UploadedImage;
import vn.carenta.service.ImageService;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URLConnection;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class ImageServiceImpl implements ImageService {
    private static final String PREFIX = "/api/images/";
    private final IImageDao images;

    public ImageServiceImpl(IImageDao images) {
        this.images = images;
    }

    @Override
    public String upload(Account account, MultipartFile file) {
        if (file.isEmpty()) throw new ResponseStatusException(BAD_REQUEST, "Ảnh trống");
        try {
            byte[] bytes = file.getBytes();
            String type = imageType(bytes);
            if (!"image/jpeg".equals(type) && !"image/png".equals(type)) {
                throw new ResponseStatusException(UNSUPPORTED_MEDIA_TYPE);
            }
            UploadedImage image = new UploadedImage(account, bytes);
            images.create(image);
            return PREFIX + image.getId();
        } catch (IOException e) {
            throw new ResponseStatusException(BAD_REQUEST, "Không đọc được ảnh");
        }
    }

    // Dựa vào phần đầu tệp, không dựa vào đuôi tên tệp do người dùng đặt.
    @Override
    public String imageType(byte[] bytes) throws IOException {
        return URLConnection.guessContentTypeFromStream(new ByteArrayInputStream(bytes));
    }

    @Override
    public byte[] readPublic(String id) {
        UploadedImage image = images.findPublic(id);
        if (image == null) throw new ResponseStatusException(NOT_FOUND);
        return image.getContent();
    }

    @Override
    public void validateReference(String url, Long accountId) {
        if (url == null || url.matches("https://[^/ ]+.*")) return;
        if (url.startsWith(PREFIX)) {
            UploadedImage image = images.findPublic(url.substring(PREFIX.length()));
            if (image != null && image.getUploader().getId().equals(accountId)) return;
        }
        throw new ResponseStatusException(BAD_REQUEST, "Hãy dùng ảnh đã tải lên hoặc đường dẫn HTTPS.");
    }
}
