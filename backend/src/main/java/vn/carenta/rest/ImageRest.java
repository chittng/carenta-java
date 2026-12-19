package vn.carenta.rest;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

public interface ImageRest {

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<Map<String, String>> upload(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @RequestParam MultipartFile file);

    @GetMapping("/{id}")
    ResponseEntity<byte[]> read(@PathVariable String id) throws IOException;
}
