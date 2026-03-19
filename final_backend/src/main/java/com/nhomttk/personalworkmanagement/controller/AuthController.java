package com.nhomttk.personalworkmanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nhomttk.personalworkmanagement.dto.AuthResponse;
import com.nhomttk.personalworkmanagement.dto.LoginRequest;
import com.nhomttk.personalworkmanagement.dto.RegisterRequest;
import com.nhomttk.personalworkmanagement.service.LoginService;
import com.nhomttk.personalworkmanagement.service.RegisterService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AuthController {

    private final RegisterService registerService;
    private final LoginService loginService;

    @Autowired
    public AuthController(RegisterService registerService, LoginService loginService) {
        this.registerService = registerService;
        this.loginService = loginService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()
                || request.getEmail() == null || request.getEmail().trim().isEmpty()
                || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new AuthResponse("error", "Thiếu dữ liệu nhập"));
        }

        boolean created = registerService.register(request);
        if (!created) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new AuthResponse("error", "Email đã tồn tại"));
        }

        return ResponseEntity.ok(new AuthResponse("success", "Đăng ký thành công"));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()
                || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new AuthResponse("error", "Thiếu dữ liệu nhập"));
        }

        boolean auth = loginService.authenticate(request);
        if (!auth) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse("error", "Sai email hoặc mật khẩu"));
        }

        return ResponseEntity.ok(new AuthResponse("success", "Đăng nhập thành công"));
    }
}
