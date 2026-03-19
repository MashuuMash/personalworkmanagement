package com.nhomttk.personalworkmanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.nhomttk.personalworkmanagement.dto.LoginRequest;
import com.nhomttk.personalworkmanagement.model.User;

@Service
public class LoginService {

    private final UserStore userStore;

    @Autowired
    public LoginService(UserStore userStore) {
        this.userStore = userStore;
    }

    public boolean authenticate(LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            return false;
        }

        User user = userStore.findByEmail(request.getEmail());
        if (user == null) {
            return false;
        }

        return userStore.passwordMatches(request.getPassword(), user.getHashedPassword());
    }
}
