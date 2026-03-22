package com.nhomttk.personalworkmanagement.observer;

import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.TaskHistory;
import com.nhomttk.personalworkmanagement.repository.TaskHistoryRepository;

@Component
public class HistoryObserver {

    @Autowired
    private TaskHistoryRepository taskHistoryRepository;

    public void onTaskAction(Task task, String action, String oldStatus, String newStatus) {
    TaskHistory history = new TaskHistory();
    Integer targetLogId = (task.getParentId() != null) ? task.getParentId() : task.getId();
    
    history.setTaskId(targetLogId);
    history.setAction(action);
    
    // Nếu là UPDATE_INFO (sửa task chính), ta không cần quan tâm status cũ/mới
    history.setOldStatus(oldStatus != null ? oldStatus : ""); 
    history.setNewStatus(newStatus != null ? newStatus : "");
    history.setChangedAt(new Date());
    
    // Ghi nhận tên task cụ thể để hiện trên timeline
    String detail = (task.getParentId() != null) ? task.getTitle() : "Task chinh";
    history.setDescription(detail);

    taskHistoryRepository.save(history);
}
}