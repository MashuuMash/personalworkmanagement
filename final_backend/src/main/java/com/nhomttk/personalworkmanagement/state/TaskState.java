package com.nhomttk.personalworkmanagement.state;

import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskState {
    void next(Task task);    // Chuyển đến trạng thái kế tiếp
    void prev(Task task);    // Quay lại trạng thái trước đó
    String getStatusName();  // Trả về chuỗi "TODO", "IN_PROGRESS", "DONE"
}