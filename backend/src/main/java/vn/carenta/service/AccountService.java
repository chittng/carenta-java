package vn.carenta.service;

import vn.carenta.entity.Account;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ChangePasswordRequest;
import vn.carenta.wrapper.LoginRequest;
import vn.carenta.wrapper.ProfileRequest;
import vn.carenta.wrapper.RegisterRequest;

public interface AccountService {

    AccountWrapper register(RegisterRequest request);

    AccountWrapper authenticate(LoginRequest request);

    AccountWrapper getProfile(Long id);

    Account requireCurrentAccount(Long id);

    void requireAdmin(Long id);

    AccountWrapper update(Long id, ProfileRequest request);

    void changePassword(Long id, ChangePasswordRequest request);
}
