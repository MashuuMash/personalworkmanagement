package com.nhomttk.personalworkmanagement.command;

import org.springframework.context.ApplicationEventPublisher;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class UpdateTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final ApplicationEventPublisher eventPublisher;
    private final Task task;
    private final String oldStatus;

    public UpdateTaskCommand(TaskRepository repository, ApplicationEventPublisher publisher, Task task, String oldStatus) {
        this.repository = repository;
        this.eventPublisher = publisher;
        this.task = task;
        this.oldStatus = oldStatus;
    }

    @Override
    public Object execute() {
        Task saved = repository.save(task);

        String action;
        if (saved.getParentId() != null) {
            action = "DONE".equals(saved.getStatus()) ? "SUBTASK_DONE" : "SUBTASK_UPDATE";
        } else {
            action = "UPDATE_STATUS";
        }

        // Phát sự kiện thay vì gọi trực tiếp observer
        eventPublisher.publishEvent(new TaskActionEvent(saved, action, oldStatus, saved.getStatus()));
        return saved;
    }

    @Override
    public void undo() {
        String currentStatus = task.getStatus();
        task.setStatus(oldStatus);
        repository.save(task);
        
        // Ghi log hoàn tác qua sự kiện
        eventPublisher.publishEvent(new TaskActionEvent(task, "UNDO_STATUS", currentStatus, oldStatus));
    }
}