package com.nhomttk.personalworkmanagement.service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * Singleton Pattern: Bill Pugh Initialization Thread-safe token manager for
 * centralized token handling - Manages active tokens - Supports token
 * revocation (logout) - Thread-safe operations
 */
public class TokenManager {

    /**
     * Bill Pugh Singleton: Instance created only when first accessed
     * Thread-safe without synchronized blocks
     */
    private static class SingletonHolder {

        static final TokenManager INSTANCE = new TokenManager();
    }

    // Token storage: email -> token
    private final ConcurrentMap<String, String> activeTokens = new ConcurrentHashMap<>();

    // Revoked tokens: token -> revocation timestamp
    private final ConcurrentMap<String, Long> revokedTokens = new ConcurrentHashMap<>();

    // Lock for complex operations
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    /**
     * Private constructor - prevents instantiation
     */
    private TokenManager() {
    }

    /**
     * Public method to get singleton instance
     */
    public static TokenManager getInstance() {
        return SingletonHolder.INSTANCE;
    }

    /**
     * Store a newly generated token
     */
    public void storeToken(String email, String token) {
        lock.writeLock().lock();
        try {
            activeTokens.put(email, token);
            // Remove from revoked if was revoked before
            revokedTokens.remove(token);
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Get stored token for an email
     */
    public String getToken(String email) {
        lock.readLock().lock();
        try {
            return activeTokens.get(email);
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * Check if token is active (not revoked)
     */
    public boolean isTokenActive(String token) {
        lock.readLock().lock();
        try {
            return !revokedTokens.containsKey(token);
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * Revoke a token (logout)
     */
    public void revokeToken(String token) {
        lock.writeLock().lock();
        try {
            revokedTokens.put(token, System.currentTimeMillis());
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Revoke all tokens for a user (logout from all devices)
     */
    public void revokeUserTokens(String email) {
        lock.writeLock().lock();
        try {
            String token = activeTokens.remove(email);
            if (token != null) {
                revokedTokens.put(token, System.currentTimeMillis());
            }
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Clear all tokens (use for testing or emergency)
     */
    public void clear() {
        lock.writeLock().lock();
        try {
            activeTokens.clear();
            revokedTokens.clear();
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Get active token count
     */
    public int getActiveTokenCount() {
        lock.readLock().lock();
        try {
            return activeTokens.size();
        } finally {
            lock.readLock().unlock();
        }
    }
}
