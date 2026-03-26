package com.nhomttk.personalworkmanagement.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.model.UserConfig;
import com.nhomttk.personalworkmanagement.repository.UserConfigRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;
import com.nhomttk.personalworkmanagement.service.JwtUtil;

@RestController
@RequestMapping("/api/config")
public class ConfigController {

    @Autowired private UserConfigRepository configRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private JwtUtil jwtUtil;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getConfig(@CookieValue("jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        User user = userRepository.findByEmail(email).orElseThrow();
    
        UserConfig config = configRepository.findByUserId(user.getId())
                        .orElse(new UserConfig(user.getId(), "LIGHT"));
    
        config.applyState();
    
        Map<String, Object> response = new HashMap<>();
        response.put("theme", config.getTheme());
        response.put("palette", config.fetchColors());
    
            return ResponseEntity.ok(response);
    }

    @PutMapping("/theme")
    public ResponseEntity<UserConfig> updateTheme(@RequestBody Map<String, String> body, @CookieValue("jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        User user = userRepository.findByEmail(email).orElseThrow();
        UserConfig config = configRepository.findByUserId(user.getId()).orElse(new UserConfig(user.getId(), "LIGHT"));
        
        config.setTheme(body.get("theme"));
        return ResponseEntity.ok(configRepository.save(config));
    }

    @PutMapping("/toggle-theme")
    public ResponseEntity<UserConfig> toggleTheme(@CookieValue("jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserConfig config = configRepository.findByUserId(user.getId())
                .orElse(new UserConfig(user.getId(), "LIGHT"));

        if ("LIGHT".equals(config.getTheme())) {
            config.setTheme("DARK");
        } else {
            config.setTheme("LIGHT");
        }

        return ResponseEntity.ok(configRepository.save(config));
    }
    
}