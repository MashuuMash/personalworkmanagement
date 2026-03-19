package com.nhomttk.personalworkmanagement.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.nhomttk.personalworkmanagement.model.TaskHistory;

@Repository
public interface TaskHistoryRepository extends MongoRepository<TaskHistory, Integer> {
    // Tìm lịch sử theo task_id, sắp xếp theo thời gian mới nhất
    List<TaskHistory> findByTaskIdOrderByChangedAtDesc(Integer taskId);
}