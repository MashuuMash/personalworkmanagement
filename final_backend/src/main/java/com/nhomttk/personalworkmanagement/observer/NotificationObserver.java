package com.nhomttk.personalworkmanagement.observer;

import java.util.Date;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class NotificationObserver {

    @EventListener
    public void handleTaskNotification(TaskActionEvent event) {
        Task task = event.getTask();
        
        if (("HIGH".equals(task.getPriority()) || isNearDeadline(task.getDeadline())) && !"DONE".equals(task.getStatus())) {
            System.out.println("ALERT: Task quan trọng mới ghi nhận: " + task.getTitle());
        }   
    }
    
    private boolean isNearDeadline(Date deadline) {
        if (deadline == null) return false;
        long diff = deadline.getTime() - System.currentTimeMillis();
        long days = diff / (1000 * 60 * 60 * 24);
            return days >= 0 && days <= 7;
    }
}