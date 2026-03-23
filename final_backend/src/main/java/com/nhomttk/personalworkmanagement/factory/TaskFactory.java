package com.nhomttk.personalworkmanagement.factory;

import java.util.Date;

import com.nhomttk.personalworkmanagement.model.Task;

public class TaskFactory {

    public static Task createTask(String title, String description, String userId, String categoryId, Date deadline, String priority) {
        Task task = new Task();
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
