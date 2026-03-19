package com.nhomttk.personalworkmanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.nhomttk.personalworkmanagement.dto.RegisterRequest;
import com.nhomttk.personalworkmanagement.model.User;

@Service
public class RegisterService {

    private final UserStore userStore;

    @Autowired
    public RegisterService(UserStore userStore) {
        this.userStore = userStore;
    }

    public boolean register(RegisterRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            return false;
        }

        if (userStore.existsByEmail(request.getEmail())) {
            return false;
        }

        String hashedPassword = userStore.hashPassword(request.getPassword());
        User user = new User(request.getFullName(), request.getEmail(), hashedPassword);
        userStore.save(user);
        return true;
    }
}
