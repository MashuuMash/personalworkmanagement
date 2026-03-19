package com.nhomttk.personalworkmanagement.observer;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class HistoryObserver implements TaskObserver {

    @Autowired
    private MongoTemplate mongoTemplate;

    @Override
    public void onTaskAction(Task task, String action, String oldStatus, String newStatus) {
        Map<String, Object> history = new HashMap<>();
        history.put("task_id", task.getId());
        history.put("action", action);
        history.put("old_status", oldStatus);
        history.put("new_status", newStatus);
        history.put("changed_at", new Date());

        // Lưu vào collection task_history như trong file init của bạn
        mongoTemplate.insert(history, "task_history");
        System.out.println("Observer: Đã lưu lịch sử cho Task " + task.getId());
    }
}