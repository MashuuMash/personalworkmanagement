package com.nhomttk.personalworkmanagement.controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {
    
    @Autowired
    private TaskRepository taskRepository;

    @GetMapping
    public List<Task> getAllTasks() {
    System.out.println("--- ĐANG KIỂM TRA KẾT NỐI MONGODB ---");
    try {
        List<Task> tasks = taskRepository.findAll();
        System.out.println("Dữ liệu tìm thấy: " + tasks.size() + " bản ghi.");
        if (tasks.size() > 0) {
            System.out.println("Tiêu đề task đầu tiên: " + tasks.get(0).getTitle());
        }
        return tasks;
    } catch (Exception e) {
        System.out.println("LỖI KẾT NỐI: " + e.getMessage());
        return null;
    }
}
}