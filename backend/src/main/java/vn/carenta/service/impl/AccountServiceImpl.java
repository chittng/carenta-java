package vn.carenta.service.impl;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.carenta.converter.AccountConverter;
import vn.carenta.dao.IAccountDao;
import vn.carenta.entity.Account;
import vn.carenta.service.AccountService;
import vn.carenta.service.ImageService;
import vn.carenta.wrapper.AccountWrapper;
import vn.carenta.wrapper.ChangePasswordRequest;
import vn.carenta.wrapper.LoginRequest;
import vn.carenta.wrapper.ProfileRequest;
import vn.carenta.wrapper.RegisterRequest;

import java.util.Locale;

import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class AccountServiceImpl implements AccountService {
    private final IAccountDao accounts;
    private final PasswordEncoder encoder;
    private final ImageService images;
    private final AccountConverter converter;

    public AccountServiceImpl(
            IAccountDao accounts,
            PasswordEncoder encoder,
            ImageService images,
            AccountConverter converter) {
        this.accounts = accounts;
        this.encoder = encoder;
        this.images = images;
        this.converter = converter;
    }

    @Override
    public AccountWrapper register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (accounts.findByEmail(email) != null) {
            throw new ResponseStatusException(CONFLICT, "Email đã được đăng ký");
        }
        Account account = new Account(request.getName().trim(), email, encoder.encode(request.getPassword()));
        accounts.create(account);
        return converter.toWrapper(account);
    }

    @Override
    public AccountWrapper authenticate(LoginRequest request) {
        Account account = accounts.findByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        if (account == null || !encoder.matches(request.getPassword(), account.getPasswordHash())) {
            throw new ResponseStatusException(UNAUTHORIZED, "Sai email hoặc mật khẩu");
        }
        checkUnlocked(account);
        return converter.toWrapper(account);
    }

    private void checkUnlocked(Account account) {
        if (account.isLocked()) throw new ResponseStatusException(FORBIDDEN, "Tài khoản đã bị khóa.");
    }

    @Override
    public void requireAdmin(Long id) {
        if (!requireCurrentAccount(id).isAdmin()) {
            throw new ResponseStatusException(FORBIDDEN, "Chỉ quản trị viên được thực hiện thao tác này.");
        }
    }

    @Override
    public AccountWrapper getProfile(Long id) {
        return converter.toWrapper(requireCurrentAccount(id));
    }

    @Override
    public Account requireCurrentAccount(Long id) {
        if (id == null) throw new ResponseStatusException(UNAUTHORIZED);
        Account account = accounts.getByPk(id);
        if (account == null) throw new ResponseStatusException(UNAUTHORIZED);
        checkUnlocked(account);
        return account;
    }

    @Override
    public AccountWrapper update(Long id, ProfileRequest request) {
        Account account = requireCurrentAccount(id);
        images.validateReference(request.getAvatarUrl(), id);
        account.updateProfile(request.getName(), request.getAvatarUrl(), request.getCity(), request.getBio());

        if (request.getPhone() != null) {
            String phone = request.getPhone();
            if (phone.startsWith("0")) phone = "+84" + phone.substring(1);
            if (phone.isEmpty()) {
                account.setPhone(null);
            } else if (!phone.equals(account.getPhone())) {
                if (accounts.findByPhone(phone) != null) {
                    throw new ResponseStatusException(CONFLICT, "Số điện thoại đã được sử dụng.");
                }
                account.setPhone(phone);
            }
        }
        return converter.toWrapper(accounts.update(account));
    }

    @Override
    public void changePassword(Long id, ChangePasswordRequest request) {
        Account account = requireCurrentAccount(id);
        if (!encoder.matches(request.getCurrentPassword(), account.getPasswordHash())) {
            throw new ResponseStatusException(BAD_REQUEST, "Mật khẩu hiện tại không đúng");
        }
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new ResponseStatusException(BAD_REQUEST, "Hãy chọn mật khẩu mới");
        }
        account.replacePassword(encoder.encode(request.getNewPassword()));
        accounts.update(account);
    }
}
