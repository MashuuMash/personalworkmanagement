package com.nhomttk.personalworkmanagement.filter;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.nhomttk.personalworkmanagement.service.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Set<String> WHITELIST = new HashSet<>(Arrays.asList(
            "/api/login",
            "/api/register",
            "/api/logout"
    ));

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (!path.startsWith("/api/")) {
            return true;
        }
        return WHITELIST.contains(path);
    }

    @Override
protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
        throws ServletException, IOException {

    // 1. Ghi Header CORS lên TẤT CẢ các response (kể cả response lỗi)
    response.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
    response.setHeader("Access-Control-Allow-Credentials", "true");

    // 2. Xử lý request nháp OPTIONS
    if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
        response.setStatus(HttpServletResponse.SC_OK);
        return;
    }

    String path = request.getRequestURI();
    System.out.println("--- Filter đang xử lý request: " + path + " [" + request.getMethod() + "] ---");

    // 3. Cho qua không cần check token với Login/Register
    if (path.contains("/api/login") || path.contains("/api/register")) {
        filterChain.doFilter(request, response);
        return;
    }

    try {
        String jwtToken = extractTokenFromCookies(request);
        
        if (jwtToken != null && jwtUtil.validateToken(jwtToken)) {
            System.out.println("Token hợp lệ cho: " + jwtUtil.getEmailFromToken(jwtToken));
            filterChain.doFilter(request, response);
        } else {
            System.out.println("LỖI: Không tìm thấy Token hoặc Token không hợp lệ!");
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Unauthorized: Please login again\"}");
        }
    } catch (Exception e) {
        System.out.println("LỖI hệ thống tại Filter: " + e.getMessage());
        response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
    }
}

    private String extractTokenFromCookies(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if ("jwttoken".equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
