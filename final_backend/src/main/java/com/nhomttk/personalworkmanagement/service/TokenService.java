package com.nhomttk.personalworkmanagement.service;

import org.springframework.stereotype.Service;

/**
 * Spring Service Wrapper for TokenManager Singleton Provides access to
 * TokenManager through Spring Dependency Injection
 */
@Service
public class TokenService {

    /**
     * Store token for a user
     */
    public void storeToken(String email, String token) {
        TokenManager.getInstance().storeToken(email, token);
    }

    /**
     * Get stored token for a user
     */
    public String getToken(String email) {
        return TokenManager.getInstance().getToken(email);
    }

    /**
     * Check if token is active (not revoked)
     */
    public boolean isTokenActive(String token) {
        return TokenManager.getInstance().isTokenActive(token);
    }

    /**
     * Revoke a single token
     */
    public void revokeToken(String token) {
        TokenManager.getInstance().revokeToken(token);
    }

    /**
     * Revoke all tokens for a user (logout from all devices)
     */
    public void revokeUserTokens(String email) {
        TokenManager.getInstance().revokeUserTokens(email);
    }

    /**
     * Get active token count
     */
    public int getActiveTokenCount() {
        return TokenManager.getInstance().getActiveTokenCount();
    }
}
