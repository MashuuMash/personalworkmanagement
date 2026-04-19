package com.nhomttk.personalworkmanagement.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskRepository extends MongoRepository<Task, Integer> {

    List<Task> findByUserId(String userId);

    List<Task> findByParentId(Integer parentId);

    long countByParentId(Integer parentId);

    long countByParentIdAndStatusNot(Integer parentId, String status);

    List<Task> findByUserIdAndParentIdIsNull(String userId);

    long countByCategoryId(Integer categoryId);

    long countByCategoryId(String categoryId);
    
    List<Task> findByUserIdAndParentIdIsNullAndStatus(String userId, String status);
    
    List<Task> findByUserIdAndParentIdIsNullAndStatusNot(String userId, String status);

    long countByCategoryIdAndParentIdIsNull(Integer categoryId);
    
    long countByCategoryIdAndParentIdIsNull(String categoryId);
}
