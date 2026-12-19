package vn.carenta;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import vn.carenta.entity.Account;
import vn.carenta.entity.Booking;
import vn.carenta.entity.Car;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:carenta;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.sql.init.mode=never"
})
@AutoConfigureMockMvc
@Transactional
abstract class ApiTest {
    @Autowired MockMvc mvc;
    @Autowired EntityManager em;

    Account owner;
    Account renter;
    Car car;
    LocalDateTime now;

    @BeforeEach
    void setUp() {
        now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).truncatedTo(ChronoUnit.MINUTES);
        owner = new Account("Minh", "minh@example.com", "unused");
        renter = new Account("Lan", "lan@example.com", "unused");
        em.persist(owner);
        em.persist(renter);
        car = new Car(owner, "Honda", "City", BigDecimal.valueOf(750000));
        car.setModeration(Car.Moderation.APPROVED);
        em.persist(car);
    }

    Booking booking(LocalDateTime pickup, LocalDateTime end) {
        Booking booking = new Booking(car, renter, pickup, end, "Giao tại nhà");
        em.persist(booking);
        return booking;
    }
}
