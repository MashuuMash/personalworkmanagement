package com.nhomttk.personalworkmanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.nhomttk.personalworkmanagement.dto.RegisterRequest;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.model.UserConfig;
import com.nhomttk.personalworkmanagement.repository.UserConfigRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;


@Service
public class RegisterService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder;

    @Autowired
    public RegisterService(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.encoder = new BCryptPasswordEncoder();
    }

    @Autowired
    private UserConfigRepository configRepository;

    public boolean register(RegisterRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            return false;
        }

        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            return false;
        }

        String hashedPassword = encoder.encode(request.getPassword());
        User user = new User(request.getFullName(), request.getEmail().toLowerCase(), hashedPassword);
        User savedUser = userRepository.save(user);
        
        UserConfig defaultConfig = new UserConfig(savedUser.getId(), "LIGHT");
        configRepository.save(defaultConfig);

        return true;
    }
}
