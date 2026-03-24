package com.nhomttk.personalworkmanagement.command;

import org.springframework.context.ApplicationEventPublisher;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class DeleteTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final ApplicationEventPublisher eventPublisher;
    private final Integer taskId;

    public DeleteTaskCommand(TaskRepository repository, ApplicationEventPublisher publisher, Integer taskId) {
        this.repository = repository;
        this.eventPublisher = publisher;
        this.taskId = taskId;
    }

    @Override
    public Object execute() {
        repository.findById(taskId).ifPresent(task -> {
            String action = (task.getParentId() != null) ? "DELETE_SUBTASK" : "DELETE_TASK";
            // Phát sự kiện xóa task
            eventPublisher.publishEvent(new TaskActionEvent(task, action, task.getStatus(), null));
        });
        
        repository.deleteById(taskId);
        return null;
    }

    @Override
    public void undo() {
        // Command này hiện tại chưa hỗ trợ undo dữ liệu đã xóa hoàn toàn
    }
}