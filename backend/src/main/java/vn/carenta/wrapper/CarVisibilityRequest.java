package vn.carenta.wrapper;

import jakarta.validation.constraints.NotNull;

public class CarVisibilityRequest {
    @NotNull
    private Boolean listed;

    public Boolean getListed() {
        return listed;
    }

    public void setListed(Boolean listed) {
        this.listed = listed;
    }
}
