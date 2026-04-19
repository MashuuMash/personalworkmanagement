package com.nhomttk.personalworkmanagement.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.nhomttk.personalworkmanagement.model.UserConfig;

public interface UserConfigRepository extends MongoRepository<UserConfig, String> {
    Optional<UserConfig> findByUserId(String userId);
}