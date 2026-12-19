package vn.carenta.service;

import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ProfileRequest;

import java.util.List;

public interface AdminUserService {
    List<AccountWrapper> listUsers(Long adminId);

    AccountWrapper updateProfile(Long adminId, Long userId, ProfileRequest request);

    AccountWrapper setLocked(Long adminId, Long userId, boolean locked);

    AccountWrapper changeRole(Long adminId, Long userId, boolean admin);
}
