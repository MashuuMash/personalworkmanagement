package com.nhomttk.personalworkmanagement.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskRepository extends MongoRepository<Task, String>{
    
}
