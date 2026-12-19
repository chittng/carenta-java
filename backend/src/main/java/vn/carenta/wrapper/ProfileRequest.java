package vn.carenta.wrapper;

import jakarta.validation.constraints.*;

public class ProfileRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @Size(max = 2048)
    private String avatarUrl;

    @Size(max = 120)
    private String city;

    @Size(max = 500)
    private String bio;

    @Pattern(regexp = "|(0|[+]84)[35789][0-9]{8}")
    private String phone;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}
