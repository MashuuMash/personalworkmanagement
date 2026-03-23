package com.nhomttk.personalworkmanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nhomttk.personalworkmanagement.dto.AuthResponse;
import com.nhomttk.personalworkmanagement.dto.LoginRequest;
import com.nhomttk.personalworkmanagement.dto.RegisterRequest;
import com.nhomttk.personalworkmanagement.repository.UserRepository;
import com.nhomttk.personalworkmanagement.service.JwtUtil;
import com.nhomttk.personalworkmanagement.service.LoginService;
import com.nhomttk.personalworkmanagement.service.RegisterService;
import com.nhomttk.personalworkmanagement.service.TokenManager;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    private final RegisterService registerService;
    private final LoginService loginService;
    private final JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    public AuthController(RegisterService registerService, LoginService loginService, JwtUtil jwtUtil) {
        this.registerService = registerService;
        this.loginService = loginService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()
                || request.getEmail() == null || request.getEmail().trim().isEmpty()
                || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new AuthResponse("error", "Thiếu dữ liệu nhập"));
        }

        boolean created = registerService.register(request);
        if (!created) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(new AuthResponse("error", "Email đã tồn tại"));
        }

        return ResponseEntity.ok(new AuthResponse("success", "Đăng ký thành công"));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()
                || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new AuthResponse("error", "Thiếu dữ liệu nhập"));
        }

        boolean auth = loginService.authenticate(request);
        if (!auth) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new AuthResponse("error", "Sai email hoặc mật khẩu"));
        }

        String token = jwtUtil.generateToken(request.getEmail());

        // Store token in Singleton TokenManager
        TokenManager.getInstance().storeToken(request.getEmail(), token);

        ResponseCookie cookie = ResponseCookie.from("jwttoken", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(3600)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new AuthResponse("success", "Đăng nhập thành công"));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(@CookieValue(value = "jwttoken", required = false) String token) {
        if (token == null || token.isEmpty() || !jwtUtil.validateToken(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new AuthResponse("error", "Unauthorized"));
        }
        String email = jwtUtil.getEmailFromToken(token);
        return ResponseEntity.ok(new AuthResponse("success", "Authenticated: " + email));
    }

    @PostMapping("/logout")
    public ResponseEntity<AuthResponse> logout(@CookieValue(value = "jwttoken", required = false) String token) {
        // Revoke token in Singleton TokenManager
        if (token != null && !token.isEmpty()) {
            TokenManager.getInstance().revokeToken(token);
        }

        ResponseCookie cookie = ResponseCookie.from("jwttoken", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .sameSite("None")
                .build();
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(new AuthResponse("success", "Đã đăng xuất"));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getMyProfile(@CookieValue(value = "jwttoken", required = false) String token) {
        if (token == null || !jwtUtil.validateToken(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String email = jwtUtil.getEmailFromToken(token);
    
            return userRepository.findByEmail(email)
                .map(user -> {
                    user.setHashedPassword(null); 
                    return ResponseEntity.ok(user);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
