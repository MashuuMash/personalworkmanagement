package com.nhomttk.personalworkmanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.nhomttk.personalworkmanagement.dto.LoginRequest;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.repository.UserRepository;

@Service
public class LoginService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder;

    @Autowired
    public LoginService(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.encoder = new BCryptPasswordEncoder();
    }

    public boolean authenticate(LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            return false;
        }

        User user = userRepository.findByEmail(request.getEmail().toLowerCase()).orElse(null);
        if (user == null) {
            return false;
        }

        return encoder.matches(request.getPassword(), user.getHashedPassword());
    }
}
