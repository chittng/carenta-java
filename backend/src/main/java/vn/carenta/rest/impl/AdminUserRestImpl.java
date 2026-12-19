package vn.carenta.rest.impl;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.carenta.rest.AdminUserRest;
import vn.carenta.service.AdminUserService;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.AdminRoleRequest;
import vn.carenta.wrapper.AdminLockRequest;
import vn.carenta.wrapper.ProfileRequest;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserRestImpl implements AdminUserRest {
    private final AdminUserService users;

    public AdminUserRestImpl(AdminUserService users) {
        this.users = users;
    }

    @Override
    public ResponseEntity<List<AccountWrapper>> listUsers(Long accountId) {
        return ResponseEntity.ok(users.listUsers(accountId));
    }

    @Override
    public ResponseEntity<AccountWrapper> updateProfile(Long accountId, Long id, ProfileRequest request) {
        return ResponseEntity.ok(users.updateProfile(accountId, id, request));
    }

    @Override
    public ResponseEntity<AccountWrapper> setLocked(Long accountId, Long id, AdminLockRequest request) {
        return ResponseEntity.ok(users.setLocked(accountId, id, request.getLocked()));
    }

    @Override
    public ResponseEntity<AccountWrapper> changeRole(Long accountId, Long id, AdminRoleRequest request) {
        return ResponseEntity.ok(users.changeRole(accountId, id, request.getAdmin()));
    }
}
