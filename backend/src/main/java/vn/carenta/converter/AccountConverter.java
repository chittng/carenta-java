package vn.carenta.converter;

import org.springframework.stereotype.Component;
import vn.carenta.entity.Account;
import vn.carenta.wrapper.AccountWrapper;

@Component
public class AccountConverter {

    public AccountWrapper toWrapper(Account account) {
        AccountWrapper wrapper = new AccountWrapper();
        wrapper.setId(account.getId());
        wrapper.setName(account.getName());
        wrapper.setEmail(account.getEmail());
        wrapper.setAvatarUrl(account.getAvatarUrl());
        wrapper.setCity(account.getCity());
        wrapper.setBio(account.getBio());
        wrapper.setPhone(account.getPhone());
        wrapper.setAdmin(account.isAdmin());
        wrapper.setLocked(account.isLocked());
        return wrapper;
    }
}
