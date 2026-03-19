package com.nhomttk.personalworkmanagement.factory;

import java.util.ArrayList;
import java.util.Date;

import com.nhomttk.personalworkmanagement.model.Task;

public class TaskFactory {
    public static Task createTask(String title, String description, Integer userId, Integer categoryId, Date deadline, String priority) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setUserId(userId);
        task.setCategoryId(categoryId);
        task.setDeadline(deadline);
        task.setPriority(priority != null ? priority : "MEDIUM");
        task.setStatus("TODO");
        task.setTags(new ArrayList<>());
        
        return task;
    }
}