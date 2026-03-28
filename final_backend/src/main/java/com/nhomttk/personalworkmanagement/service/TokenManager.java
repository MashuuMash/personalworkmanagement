package com.nhomttk.personalworkmanagement.service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class TokenManager {
    private static class SingletonHolder {

        static final TokenManager INSTANCE = new TokenManager();
    }

    private final ConcurrentMap<String, String> activeTokens = new ConcurrentHashMap<>();

    private final ConcurrentMap<String, Long> revokedTokens = new ConcurrentHashMap<>();

    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    private TokenManager() {
    }

    public static TokenManager getInstance() {
        return SingletonHolder.INSTANCE;
    }

    public void storeToken(String email, String token) {
        lock.writeLock().lock();
        try {
            activeTokens.put(email, token);
            revokedTokens.remove(token);
        } finally {
            lock.writeLock().unlock();
        }
    }

    public String getToken(String email) {
        lock.readLock().lock();
        try {
            return activeTokens.get(email);
        } finally {
            lock.readLock().unlock();
        }
    }

    public boolean isTokenActive(String token) {
        lock.readLock().lock();
        try {
            return !revokedTokens.containsKey(token);
        } finally {
            lock.readLock().unlock();
        }
    }

    public void revokeToken(String token) {
        lock.writeLock().lock();
        try {
            revokedTokens.put(token, System.currentTimeMillis());
        } finally {
            lock.writeLock().unlock();
        }
    }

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

    public void clear() {
        lock.writeLock().lock();
        try {
            activeTokens.clear();
            revokedTokens.clear();
        } finally {
            lock.writeLock().unlock();
        }
    }

    public int getActiveTokenCount() {
        lock.readLock().lock();
        try {
            return activeTokens.size();
        } finally {
            lock.readLock().unlock();
        }
    }
}
