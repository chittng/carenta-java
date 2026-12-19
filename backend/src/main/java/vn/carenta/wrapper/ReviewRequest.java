package vn.carenta.wrapper;

import jakarta.validation.constraints.*;

public class ReviewRequest {
    @NotNull @Min(1) @Max(5)
    private Integer carRating;

    @NotNull @Min(1) @Max(5)
    private Integer ownerRating;

    @Size(max = 1000)
    private String comment;

    public Integer getCarRating() {
        return carRating;
    }

    public void setCarRating(Integer carRating) {
        this.carRating = carRating;
    }

    public Integer getOwnerRating() {
        return ownerRating;
    }

    public void setOwnerRating(Integer ownerRating) {
        this.ownerRating = ownerRating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
