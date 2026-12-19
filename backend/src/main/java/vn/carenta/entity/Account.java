package vn.carenta.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "accounts", uniqueConstraints = @UniqueConstraint(name = "uk_accounts_email", columnNames = "email"))
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(length = 2048)
    private String avatarUrl;

    @Column(length = 120)
    private String city;

    @Column(length = 500)
    private String bio;

    @Column(unique = true, length = 16)
    private String phone;

    @Column(name = "is_admin", nullable = false, columnDefinition = "boolean default false")
    private boolean admin;

    @Column(name = "is_locked", nullable = false, columnDefinition = "boolean default false")
    private boolean locked;

    protected Account() {
    }

    public Account(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public void updateProfile(String name, String avatarUrl, String city, String bio) {
        this.name = name.strip();
        this.avatarUrl = avatarUrl;
        this.city = city;
        this.bio = bio;
    }

    public String getAvatarUrl() { return avatarUrl; }
    public String getCity() { return city; }
    public String getBio() { return bio; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public boolean isLocked() { return locked; }
    public void setLocked(boolean locked) { this.locked = locked; }
    public boolean isAdmin() { return admin; }
    public void setAdmin(boolean admin) { this.admin = admin; }

    public void replacePassword(String hash) {
        passwordHash = hash;
    }

    @JsonIgnore
    public String getPasswordHash() {
        return passwordHash;
    }
}
