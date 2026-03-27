package com.nhomttk.personalworkmanagement.command;

import org.springframework.context.ApplicationEventPublisher;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class AddTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final ApplicationEventPublisher eventPublisher;
    private final Task taskDto;
    private final String userId;
    private final Integer nextId;
    private final TaskFactory taskFactory;
    private Task savedTask;

    public AddTaskCommand(TaskRepository repository, ApplicationEventPublisher publisher, Task taskDto, String userId, Integer nextId, TaskFactory taskFactory) {
        this.repository = repository;
        this.eventPublisher = publisher;
        this.taskDto = taskDto;
        this.userId = userId;
        this.nextId = nextId;
        this.taskFactory = taskFactory;
    }

    @Override
    public Object execute() {
        Task newTask = taskFactory.createTask(
            taskDto.getTitle(), taskDto.getDescription(), userId,
            taskDto.getCategoryId(), taskDto.getDeadline(), taskDto.getPriority()
        );
        newTask.setId(nextId);

        if (taskDto.getParentId() != null) {
            newTask.setParentId(taskDto.getParentId());
            repository.findById(taskDto.getParentId()).ifPresent(parent -> {
                if ("TODO".equals(parent.getStatus())) {
                    String oldParentStatus = parent.getStatus();
                    parent.setStatus("IN_PROGRESS");
                    repository.save(parent);
                    // Phát sự kiện cập nhật trạng thái cho Task cha
                    eventPublisher.publishEvent(new TaskActionEvent(parent, "UPDATE_STATUS", oldParentStatus, "IN_PROGRESS"));
                }
            });
        }

        this.savedTask = repository.save(newTask);

        String action = (savedTask.getParentId() != null) ? "ADD_SUBTASK" : "CREATE_TASK";
        // Phát sự kiện tạo task mới
        eventPublisher.publishEvent(new TaskActionEvent(savedTask, action, null, "TODO"));

        return savedTask;
    }

    @Override
    public void undo() {
        if (savedTask != null) {
            repository.delete(savedTask);
            String undoAction = (savedTask.getParentId() != null) ? "UNDO_ADD_SUBTASK" : "UNDO_CREATE_TASK";
            eventPublisher.publishEvent(new TaskActionEvent(savedTask, undoAction, "TODO", null));
        }
    }
}