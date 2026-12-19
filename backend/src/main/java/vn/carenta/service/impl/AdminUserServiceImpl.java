package vn.carenta.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.AccountConverter;
import vn.carenta.dao.IAccountDao;
import vn.carenta.entity.Account;
import vn.carenta.service.AccountService;
import vn.carenta.service.AdminUserService;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ProfileRequest;

import java.util.List;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class AdminUserServiceImpl implements AdminUserService {
    private final AccountService accounts;
    private final IAccountDao accountDao;
    private final AccountConverter converter;

    public AdminUserServiceImpl(AccountService accounts, IAccountDao accountDao, AccountConverter converter) {
        this.accounts = accounts;
        this.accountDao = accountDao;
        this.converter = converter;
    }

    private Account findUser(Long id) {
        Account user = accountDao.getByPk(id);
        if (user == null) throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy người dùng.");
        return user;
    }

    @Override
    public List<AccountWrapper> listUsers(Long adminId) {
        accounts.requireAdmin(adminId);
        return accountDao.listAccounts().stream().map(converter::toWrapper).toList();
    }

    @Override
    public AccountWrapper updateProfile(Long adminId, Long userId, ProfileRequest request) {
        accounts.requireAdmin(adminId);
        Account user = findUser(userId);
        request.setAvatarUrl(user.getAvatarUrl());
        request.setBio(user.getBio());
        return accounts.update(userId, request);
    }

    @Override
    public AccountWrapper setLocked(Long adminId, Long userId, boolean locked) {
        accounts.requireAdmin(adminId);
        Account user = findUser(userId);
        if (user.isAdmin()) {
            throw new ResponseStatusException(CONFLICT, "Không thể khóa tài khoản quản trị viên.");
        }
        if (locked && accountDao.hasActiveTrip(userId)) {
            throw new ResponseStatusException(CONFLICT, "Cần hoàn tất chuyến đang thuê trước khi khóa tài khoản.");
        }
        user.setLocked(locked);
        return converter.toWrapper(accountDao.update(user));
    }

    @Override
    public AccountWrapper changeRole(Long adminId, Long userId, boolean admin) {
        accounts.requireAdmin(adminId);
        if (adminId.equals(userId)) {
            throw new ResponseStatusException(CONFLICT, "Bạn không thể tự đổi quyền của mình.");
        }
        Account user = findUser(userId);
        if (user.isLocked()) throw new ResponseStatusException(CONFLICT, "Hãy mở khóa tài khoản trước khi đổi quyền.");
        user.setAdmin(admin);
        return converter.toWrapper(accountDao.update(user));
    }
}
