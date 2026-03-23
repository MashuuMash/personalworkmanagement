package com.nhomttk.personalworkmanagement.command;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.observer.HistoryObserver;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

public class UpdateTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final HistoryObserver historyObserver;
    private final Task task;
    private final String oldStatus;

    public UpdateTaskCommand(TaskRepository repository, HistoryObserver observer, Task task, String oldStatus) {
        this.repository = repository;
        this.historyObserver = observer;
        this.task = task;
        this.oldStatus = oldStatus;
    }

    @Override
    public Object execute() {
        Task saved = repository.save(task);

        // Xác định loại hành động để ghi log chính xác
        String action;
        if (saved.getParentId() != null) {
            action = "DONE".equals(saved.getStatus()) ? "SUBTASK_DONE" : "SUBTASK_UPDATE";
        } else {
            action = "UPDATE_STATUS";
        }

        historyObserver.onTaskAction(saved, action, oldStatus, saved.getStatus());
        return saved;
    }

    @Override
    public void undo() {
        // Logic hoàn tác trạng thái cũ
        String currentStatus = task.getStatus();
        task.setStatus(oldStatus);
        repository.save(task);
        
        // Ghi log hành động hoàn tác vào lịch sử
        historyObserver.onTaskAction(task, "UNDO_STATUS", currentStatus, oldStatus);
    }
}