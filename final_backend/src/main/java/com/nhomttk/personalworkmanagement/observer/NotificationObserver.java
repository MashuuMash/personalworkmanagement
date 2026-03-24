package com.nhomttk.personalworkmanagement.observer;

import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

@Component
public class NotificationObserver {

    @Autowired
    private TaskRepository taskRepository;

    @EventListener
    public void handleTaskNotification(TaskActionEvent event) {
        Task task = event.getTask();
        
        // Logic: Nếu task có độ ưu tiên cao hoặc vừa được tạo/cập nhật
        if (("HIGH".equals(task.getPriority()) || isNearDeadline(task.getDeadline())) && !"DONE".equals(task.getStatus())) {
            // Ở bước này, trong đồ án, bạn có thể in ra Console để chứng minh Listener hoạt động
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