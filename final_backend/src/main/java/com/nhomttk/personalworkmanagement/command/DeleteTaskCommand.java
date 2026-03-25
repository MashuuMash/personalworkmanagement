package com.nhomttk.personalworkmanagement.command;

import org.springframework.context.ApplicationEventPublisher;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class DeleteTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final ApplicationEventPublisher eventPublisher;
    private final Integer taskId;
    private Task backupTask; // Thêm biến lưu trữ tạm thời

    public DeleteTaskCommand(TaskRepository repository, ApplicationEventPublisher publisher, Integer taskId) {
        this.repository = repository;
        this.eventPublisher = publisher;
        this.taskId = taskId;
    }

    @Override
    public Object execute() {
        repository.findById(taskId).ifPresent(task -> {
            this.backupTask = task; // SAO LƯU TRƯỚC KHI XÓA
            String action = (task.getParentId() != null) ? "DELETE_SUBTASK" : "DELETE_TASK";
            eventPublisher.publishEvent(new TaskActionEvent(task, action, task.getStatus(), null));
        });
        
        repository.deleteById(taskId);
        return null;
    }

    @Override
    public void undo() {
        if (backupTask != null) {
            // Khôi phục lại task vào database
            repository.save(backupTask); 
            // Phát sự kiện để History ghi nhận việc khôi phục
            String undoAction = (backupTask.getParentId() != null) ? "UNDO_DELETE_SUBTASK" : "UNDO_DELETE_TASK";
            eventPublisher.publishEvent(new TaskActionEvent(backupTask, undoAction, null, backupTask.getStatus()));
        }
    }
}