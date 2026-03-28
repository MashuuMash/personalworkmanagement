package com.nhomttk.personalworkmanagement.state;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskState {
    void next(Task task);
    void prev(Task task);
    String getStatusName();
}