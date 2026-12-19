package vn.carenta.wrapper;

import jakarta.validation.constraints.NotNull;

public class AdminLockRequest {
    @NotNull
    private Boolean locked;

    public Boolean getLocked() { return locked; }
    public void setLocked(Boolean locked) { this.locked = locked; }
}
