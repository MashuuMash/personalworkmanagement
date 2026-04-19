package com.nhomttk.personalworkmanagement.service;

import org.springframework.stereotype.Service;

@Service
public class TokenService {

    public void storeToken(String email, String token) {
        TokenManager.getInstance().storeToken(email, token);
    }

    public String getToken(String email) {
        return TokenManager.getInstance().getToken(email);
    }

    public boolean isTokenActive(String token) {
        return TokenManager.getInstance().isTokenActive(token);
    }

    public void revokeToken(String token) {
        TokenManager.getInstance().revokeToken(token);
    }

    public void revokeUserTokens(String email) {
        TokenManager.getInstance().revokeUserTokens(email);
    }

    public int getActiveTokenCount() {
        return TokenManager.getInstance().getActiveTokenCount();
    }
}
