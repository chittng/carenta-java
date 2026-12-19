package vn.carenta.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "uploaded_images")
public class UploadedImage {
    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Account uploader;

    // Ảnh giấy tờ từ dữ liệu cũ luôn được giữ riêng tư.
    @Column(nullable = false)
    private boolean confidential;

    @Lob
    @Column(nullable = false, columnDefinition = "MEDIUMBLOB")
    private byte[] content;

    protected UploadedImage() {}

    public UploadedImage(Account uploader, byte[] content) {
        this.id = UUID.randomUUID().toString();
        this.uploader = uploader;
        this.content = content;
    }

    public Account getUploader() { return uploader; }
    public String getId() { return id; }
    public byte[] getContent() { return content; }
}
