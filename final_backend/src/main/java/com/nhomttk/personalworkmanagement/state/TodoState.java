package com.nhomttk.personalworkmanagement.state;

import com.nhomttk.personalworkmanagement.model.Task;

public class TodoState implements TaskState {
    @Override
    public void next(Task task) {
        task.setTaskState(new InProgressState());
    }

    @Override
    public void prev(Task task) {
        // Không thể quay lại trước TODO
    }

    @Override
    public String getStatusName() {
        return "TODO";
    }
}