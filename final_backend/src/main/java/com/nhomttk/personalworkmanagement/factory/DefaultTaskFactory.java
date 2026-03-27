package com.nhomttk.personalworkmanagement.factory;

import java.util.Date;

import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.model.SimpleTask;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class DefaultTaskFactory implements TaskFactory {

    @Override
    public Task createTask(String title, String description, String userId, String categoryId, Date deadline, String priority) {
        Task task = new SimpleTask();
        task.setTitle(title);
        task.setDescription(description);
        task.setUserId(userId);
        task.setCategoryId(categoryId);
        task.setDeadline(deadline);
        task.setPriority(priority != null ? priority : "MEDIUM");
        task.setStatus("TODO");
        return task;
    }
}
