package vn.carenta;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;
import vn.carenta.entity.Account;
import vn.carenta.entity.Booking;
import vn.carenta.service.PaymentService;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PaymentApiTest extends ApiTest {
    @Autowired PaymentService payments;

    private ResultActions pay(Booking order, Account user, String kind) throws Exception {
        return mvc.perform(post("/api/bookings/{id}/payments", order.getId())
                .sessionAttr("accountId", user.getId()).contentType(APPLICATION_JSON)
                .content("{\"kind\":\"" + kind + "\"}"));
    }

    @Test
    void depositThenPaymentCollectsOnlyBalance() throws Exception {
        var order = booking(now.plusDays(1), now.plusDays(3));
        order.approve();
        pay(order, renter, "DEPOSIT").andExpect(jsonPath("$.paid").value(450000));
        pay(order, renter, "DEPOSIT").andExpect(jsonPath("$.transactions.length()").value(1));
        pay(order, renter, "PAYMENT").andExpect(jsonPath("$.transactions[1].amount").value(1050000))
                .andExpect(jsonPath("$.due").value(0));
        pay(order, renter, "PAYMENT").andExpect(jsonPath("$.paid").value(1500000))
                .andExpect(jsonPath("$.transactions.length()").value(2));
    }

    @Test
    void cancellingTwiceRefundsDepositOnce() throws Exception {
        var order = booking(now.plusDays(1), now.plusDays(3));
        order.approve();
        String path = "/api/bookings/" + order.getId();
        pay(order, renter, "DEPOSIT").andExpect(status().isOk());
        mvc.perform(patch(path + "/cancel").sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        mvc.perform(patch(path + "/cancel").sessionAttr("accountId", renter.getId())).andExpect(status().isOk());
        mvc.perform(get(path + "/payments").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$.refunded").value(450000))
                .andExpect(jsonPath("$.transactions.length()").value(2))
                .andExpect(jsonPath("$.due").value(0));
    }

    @Test
    void ownerCancellationRefundsFullPayment() throws Exception {
        var order = booking(now.plusDays(1), now.plusDays(2));
        order.approve();
        String path = "/api/bookings/" + order.getId();
        pay(order, renter, "PAYMENT").andExpect(jsonPath("$.paid").value(750000));
        pay(order, renter, "DEPOSIT").andExpect(status().isConflict());
        mvc.perform(patch(path + "/cancel").sessionAttr("accountId", owner.getId()))
                .andExpect(jsonPath("$.cancelledBy").value(owner.getId().intValue()));
        mvc.perform(get(path + "/payments").sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.refunded").value(750000));
    }

    @Test
    void retryingRefundDoesNotCreateASecondTransaction() throws Exception {
        var order = booking(now.plusDays(1), now.plusDays(2));
        order.approve();
        pay(order, renter, "PAYMENT").andExpect(status().isOk());
        payments.refundOnCancellation(order);
        payments.refundOnCancellation(order);
        mvc.perform(get("/api/bookings/{id}/payments", order.getId()).sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.refunded").value(750000))
                .andExpect(jsonPath("$.transactions.length()").value(2));
    }

    @Test
    void onlyRenterCanPayForApprovedUnexpiredBooking() throws Exception {
        var order = booking(now.plusDays(1), now.plusDays(2));
        pay(order, renter, "PAYMENT").andExpect(status().isConflict());
        order.approve();
        pay(order, owner, "PAYMENT").andExpect(status().isForbidden());
        pay(order, renter, "REFUND").andExpect(status().isBadRequest());
        var expired = booking(now.minusDays(2), now.minusDays(1));
        expired.approve();
        pay(expired, renter, "PAYMENT").andExpect(status().isConflict());
        mvc.perform(patch("/api/bookings/{id}/cancel", order.getId()).sessionAttr("accountId", renter.getId()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/bookings/{id}/payments", order.getId()).sessionAttr("accountId", renter.getId()))
                .andExpect(jsonPath("$.transactions").isEmpty());
    }
}
