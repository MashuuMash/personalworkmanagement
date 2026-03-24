package com.nhomttk.personalworkmanagement.observer;

import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.TaskHistory;
import com.nhomttk.personalworkmanagement.repository.TaskHistoryRepository;

@Component
public class HistoryObserver {

    @Autowired
    private TaskHistoryRepository taskHistoryRepository;

    @EventListener // Spring sẽ tự động gọi hàm này khi có TaskActionEvent phát ra
    public void onTaskAction(TaskActionEvent event) {
        Task task = event.getTask();
        TaskHistory history = new TaskHistory();
        
        Integer targetLogId = (task.getParentId() != null) ? task.getParentId() : task.getId();
        
        history.setTaskId(targetLogId);
        history.setAction(event.getAction());
        history.setOldStatus(event.getOldStatus() != null ? event.getOldStatus() : ""); 
        history.setNewStatus(event.getNewStatus() != null ? event.getNewStatus() : "");
        history.setChangedAt(new Date());
        
        String detail = (task.getParentId() != null) ? task.getTitle() : "Task chính";
        history.setDescription(detail);

        taskHistoryRepository.save(history);
    }
}