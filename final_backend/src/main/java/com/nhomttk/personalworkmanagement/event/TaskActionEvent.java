package com.nhomttk.personalworkmanagement.event;

import com.nhomttk.personalworkmanagement.model.Task;

public class TaskActionEvent {
    private final Task task;
    private final String action;
    private final String oldStatus;
    private final String newStatus;

    public TaskActionEvent(Task task, String action, String oldStatus, String newStatus) {
        this.task = task;
        this.action = action;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
    }

    public Task getTask() { 
        return task; 
    }
    public String getAction() { 
        return action; 
    }
    public String getOldStatus() { 
        return oldStatus; 
    }
    public String getNewStatus() { 
        return newStatus; 
    }
}