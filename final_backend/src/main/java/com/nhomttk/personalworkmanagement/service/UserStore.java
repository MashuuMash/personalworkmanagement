package com.nhomttk.personalworkmanagement.service;

import com.nhomttk.personalworkmanagement.model.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.Collections;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserStore {

    private final Map<String, User> users = new ConcurrentHashMap<>();
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @PostConstruct
    public void initializeMockData() {
        // Mock data user for testing
        String defaultEmail = "user@example.com";
        String defaultPassword = "P@ssw0rd123";
        String hashed = encoder.encode(defaultPassword);
        User user = new User("Test User", defaultEmail, hashed);
        users.put(defaultEmail.toLowerCase(), user);
    }

    public Map<String, User> getUsers() {
        return Collections.unmodifiableMap(users);
    }

    public User findByEmail(String email) {
        if (email == null) {
            return null;
        }
        return users.get(email.toLowerCase());
    }

    public boolean existsByEmail(String email) {
        return findByEmail(email) != null;
    }

    public void save(User user) {
        users.put(user.getEmail().toLowerCase(), user);
    }

    public boolean passwordMatches(String rawPassword, String encodedPassword) {
        return encoder.matches(rawPassword, encodedPassword);
    }

    public String hashPassword(String rawPassword) {
        return encoder.encode(rawPassword);
    }
}
