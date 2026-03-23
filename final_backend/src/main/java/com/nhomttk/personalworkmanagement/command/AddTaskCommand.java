package com.nhomttk.personalworkmanagement.command;

import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.observer.HistoryObserver;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class AddTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final HistoryObserver historyObserver;
    private final Task taskDto;
    private final String userId;
    private final Integer nextId;
    private Task savedTask;

    public AddTaskCommand(TaskRepository repository, HistoryObserver observer, Task taskDto, String userId, Integer nextId) {
        this.repository = repository;
        this.historyObserver = observer;
        this.taskDto = taskDto;
        this.userId = userId;
        this.nextId = nextId;
    }

    @Override
    public Object execute() {
        // 1. Sử dụng Factory để tạo Task chuẩn
        Task newTask = TaskFactory.createTask(
            taskDto.getTitle(), taskDto.getDescription(), userId,
            taskDto.getCategoryId(), taskDto.getDeadline(), taskDto.getPriority()
        );
        newTask.setId(nextId);

        // 2. Xử lý logic Subtask và Task cha
        if (taskDto.getParentId() != null) {
            newTask.setParentId(taskDto.getParentId());
            repository.findById(taskDto.getParentId()).ifPresent(parent -> {
                if ("TODO".equals(parent.getStatus())) {
                    String oldParentStatus = parent.getStatus();
                    parent.setStatus("IN_PROGRESS");
                    repository.save(parent);
                    // Ghi log cho Task cha qua Observer
                    historyObserver.onTaskAction(parent, "UPDATE_STATUS", oldParentStatus, "IN_PROGRESS");
                }
            });
        }

        this.savedTask = repository.save(newTask);

        // 3. Ghi log lịch sử cho chính Task vừa tạo
        String action = (savedTask.getParentId() != null) ? "ADD_SUBTASK" : "CREATE_TASK";
        historyObserver.onTaskAction(savedTask, action, null, "TODO");

        return savedTask;
    }

    @Override
    public void undo() {
        if (savedTask != null) {
            repository.delete(savedTask);
        }
    }
}