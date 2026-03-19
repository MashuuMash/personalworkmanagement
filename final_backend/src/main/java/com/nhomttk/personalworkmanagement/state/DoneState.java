package com.nhomttk.personalworkmanagement.state;

import com.nhomttk.personalworkmanagement.model.Task;

public class DoneState implements TaskState {
    @Override
    public void next(Task task) {
        // Đã xong thì không đi tiếp nữa
    }

    @Override
    public void prev(Task task) {
        task.setTaskState(new InProgressState());
    }

    @Override
    public String getStatusName() {
        return "DONE";
    }
}