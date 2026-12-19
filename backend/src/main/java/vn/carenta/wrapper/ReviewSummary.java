package vn.carenta.wrapper;

import java.util.ArrayList;
import java.util.List;

public class ReviewSummary {
    private long total;
    private Double averageRating;
    private List<ReviewWrapper> items = new ArrayList<>();

    public ReviewSummary() {
    }

    public ReviewSummary(Long total, Double averageRating) {
        this.total = total;
        this.averageRating = averageRating;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public List<ReviewWrapper> getItems() {
        return items;
    }

    public void setItems(List<ReviewWrapper> items) {
        this.items = items;
    }
}
