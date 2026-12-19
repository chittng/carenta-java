package vn.carenta.rest;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.AdminRoleRequest;
import vn.carenta.wrapper.AdminLockRequest;
import vn.carenta.wrapper.ProfileRequest;

import java.util.List;

public interface AdminUserRest {
    @GetMapping
    ResponseEntity<List<AccountWrapper>> listUsers(
            @SessionAttribute(name = "accountId", required = false) Long accountId);

    @PutMapping("/{id}")
    ResponseEntity<AccountWrapper> updateProfile(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody ProfileRequest request);

    @PatchMapping("/{id}/lock")
    ResponseEntity<AccountWrapper> setLocked(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody AdminLockRequest request);

    @PatchMapping("/{id}/role")
    ResponseEntity<AccountWrapper> changeRole(
            @SessionAttribute(name = "accountId", required = false) Long accountId,
            @PathVariable Long id,
            @Valid @RequestBody AdminRoleRequest request);
}
