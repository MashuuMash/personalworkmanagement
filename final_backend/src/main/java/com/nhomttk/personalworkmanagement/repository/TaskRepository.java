package com.nhomttk.personalworkmanagement.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskRepository extends MongoRepository<Task, Integer>{
    List<Task> findByUserId(Integer userId);
    List<Task> findByParentId(Integer parentId);
}
