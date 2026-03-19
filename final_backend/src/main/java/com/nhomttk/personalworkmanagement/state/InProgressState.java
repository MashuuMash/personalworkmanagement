package com.nhomttk.personalworkmanagement.state;

import com.nhomttk.personalworkmanagement.model.Task;

public class InProgressState implements TaskState {
    @Override
    public void next(Task task) {
        task.setTaskState(new DoneState());
    }

    @Override
    public void prev(Task task) {
        task.setTaskState(new TodoState());
    }

    @Override
    public String getStatusName() {
        return "IN_PROGRESS";
    }
}