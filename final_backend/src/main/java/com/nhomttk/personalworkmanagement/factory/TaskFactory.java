package com.nhomttk.personalworkmanagement.factory;

import java.util.Date;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskFactory {
    Task createTask(String title, String description, String userId, String categoryId, Date deadline, String priority);
}
