package com.nhomttk.personalworkmanagement.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.nhomttk.personalworkmanagement.model.Category;

@Repository
public interface CategoryRepository extends MongoRepository<Category, String> {

    List<Category> findByUserId(String userId);

    void deleteByIdAndUserId(String id, String userId);
}
