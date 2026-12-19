package vn.carenta.wrapper;

import jakarta.validation.constraints.NotNull;

public class AdminRoleRequest {
    @NotNull
    private Boolean admin;

    public Boolean getAdmin() {
        return admin;
    }

    public void setAdmin(Boolean admin) {
        this.admin = admin;
    }
}
