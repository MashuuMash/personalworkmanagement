package com.nhomttk.personalworkmanagement.command;

import com.nhomttk.personalworkmanagement.observer.HistoryObserver;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class DeleteTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final HistoryObserver historyObserver;
    private final Integer taskId;

    public DeleteTaskCommand(TaskRepository repository, HistoryObserver observer, Integer taskId) {
        this.repository = repository;
        this.historyObserver = observer;
        this.taskId = taskId;
    }

    @Override
    public Object execute() {
        repository.findById(taskId).ifPresent(task -> {
            // Ghi log trước khi xóa
            String action = (task.getParentId() != null) ? "DELETE_SUBTASK" : "DELETE_TASK";
            historyObserver.onTaskAction(task, action, task.getStatus(), null);
        });
        
        repository.deleteById(taskId);
        return null;
    }

    @Override
    public void undo() {
    }
}