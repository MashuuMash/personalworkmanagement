package com.nhomttk.personalworkmanagement.observer;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskObserver {
    void onTaskAction(Task task, String action, String oldStatus, String newStatus);
}