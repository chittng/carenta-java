package vn.carenta.rest.impl;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.rest.AuthRest;
import vn.carenta.service.AccountService;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ChangePasswordRequest;
import vn.carenta.wrapper.LoginRequest;
import vn.carenta.wrapper.ProfileRequest;
import vn.carenta.wrapper.RegisterRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthRestImpl implements AuthRest {
    private final AccountService accounts;

    public AuthRestImpl(AccountService accounts) {
        this.accounts = accounts;
    }

    @Override
    public ResponseEntity<AccountWrapper> register(RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accounts.register(request));
    }

    @Override
    public ResponseEntity<AccountWrapper> login(LoginRequest request, HttpServletRequest http) {
        AccountWrapper account = accounts.authenticate(request);
        HttpSession oldSession = http.getSession(false);
        if (oldSession != null) oldSession.invalidate();
        http.getSession().setAttribute("accountId", account.getId());
        return ResponseEntity.ok(account);
    }

    @Override
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<AccountWrapper> me(Long accountId) {
        return ResponseEntity.ok(accounts.getProfile(accountId));
    }

    @Override
    public ResponseEntity<AccountWrapper> update(Long accountId, ProfileRequest profile) {
        return ResponseEntity.ok(accounts.update(accountId, profile));
    }

    @Override
    public ResponseEntity<Void> changePassword(Long accountId, ChangePasswordRequest body, HttpSession session) {
        accounts.changePassword(accountId, body);
        session.invalidate();
        return ResponseEntity.noContent().build();
    }
}
