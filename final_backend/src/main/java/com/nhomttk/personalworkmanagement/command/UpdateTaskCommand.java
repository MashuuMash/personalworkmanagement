package com.nhomttk.personalworkmanagement.command;

import org.springframework.context.ApplicationEventPublisher;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

// UpdateTaskCommand.java

public class UpdateTaskCommand implements ICommand {
    private final TaskRepository repository;
    private final ApplicationEventPublisher eventPublisher;
    private final Task task;
    private final String oldStatus;
    
    private String oldTitle;
    private String oldDescription;
    private String oldPriority;
    private java.util.Date oldDeadline;
    private String oldCategoryId;

    public UpdateTaskCommand(TaskRepository repository, ApplicationEventPublisher publisher, Task task, String oldStatus) {
        this.repository = repository;
        this.eventPublisher = publisher;
        this.task = task;
        this.oldStatus = oldStatus;
        
        // Backup dữ liệu cũ ngay lập tức từ đối tượng task hiện tại (trước khi execute lưu vào DB)
        // Lưu ý: TaskService phải truyền vào status cũ thực sự từ DB vào biến oldStatus
        this.oldTitle = task.getTitle();
        this.oldDescription = task.getDescription();
        this.oldPriority = task.getPriority();
        this.oldDeadline = task.getDeadline();
        this.oldCategoryId = task.getCategoryId();
    }

    @Override
    public Object execute() {
        Task saved = repository.save(task);
        String action;
        if (saved.getParentId() != null) {
            action = "DONE".equals(saved.getStatus()) ? "SUBTASK_DONE" : "SUBTASK_UPDATE";
        } else {
            // Nếu status thay đổi thì gọi là UPDATE_STATUS, nếu không thì gọi là UPDATE_TASK
            action = oldStatus.equals(saved.getStatus()) ? "UPDATE_TASK" : "UPDATE_STATUS";
        }
        eventPublisher.publishEvent(new TaskActionEvent(saved, action, oldStatus, saved.getStatus()));
        return saved;
    }

    @Override
    public void undo() {
        String currentStatus = task.getStatus();
        
        // Khôi phục lại toàn bộ trạng thái cũ
        task.setStatus(oldStatus);
        task.setTitle(oldTitle);
        task.setDescription(oldDescription);
        task.setPriority(oldPriority);
        task.setDeadline(oldDeadline);
        task.setCategoryId(oldCategoryId);
        
        repository.save(task);

        String undoAction = (task.getParentId() != null) ? "UNDO_SUBTASK_STATUS" : "UNDO_UPDATE_TASK";
        eventPublisher.publishEvent(new TaskActionEvent(task, undoAction, currentStatus, oldStatus));
    }
}