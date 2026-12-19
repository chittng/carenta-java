package vn.carenta.rest;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ChangePasswordRequest;
import vn.carenta.wrapper.LoginRequest;
import vn.carenta.wrapper.ProfileRequest;
import vn.carenta.wrapper.RegisterRequest;

public interface AuthRest {

    @PostMapping("/register")
    ResponseEntity<AccountWrapper> register(@Valid @RequestBody RegisterRequest request);

    @PostMapping("/login")
    ResponseEntity<AccountWrapper> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest http);

    @PostMapping("/logout")
    ResponseEntity<Void> logout(HttpSession session);

    @GetMapping("/me")
    ResponseEntity<AccountWrapper> me(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PutMapping("/me")
    ResponseEntity<AccountWrapper> update(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @Valid @RequestBody ProfileRequest profile);

    @PostMapping("/change-password")
    ResponseEntity<Void> changePassword(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @Valid @RequestBody ChangePasswordRequest body,
            HttpSession session);
}
