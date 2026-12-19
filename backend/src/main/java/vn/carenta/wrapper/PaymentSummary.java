package vn.carenta.wrapper;

import java.math.BigDecimal;
import java.util.List;

public class PaymentSummary {
    private BigDecimal total;
    private BigDecimal deposit;
    private BigDecimal paid = BigDecimal.ZERO;
    private BigDecimal refunded = BigDecimal.ZERO;
    private BigDecimal due = BigDecimal.ZERO;
    private List<PaymentWrapper> transactions;

    public BigDecimal getTotal() {
        return total;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }

    public BigDecimal getDeposit() {
        return deposit;
    }

    public void setDeposit(BigDecimal deposit) {
        this.deposit = deposit;
    }

    public BigDecimal getPaid() {
        return paid;
    }

    public void setPaid(BigDecimal paid) {
        this.paid = paid;
    }

    public BigDecimal getRefunded() {
        return refunded;
    }

    public void setRefunded(BigDecimal refunded) {
        this.refunded = refunded;
    }

    public BigDecimal getDue() {
        return due;
    }

    public void setDue(BigDecimal due) {
        this.due = due;
    }

    public List<PaymentWrapper> getTransactions() {
        return transactions;
    }

    public void setTransactions(List<PaymentWrapper> transactions) {
        this.transactions = transactions;
    }
}
