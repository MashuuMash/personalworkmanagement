package com.nhomttk.personalworkmanagement.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.TaskHistory;
import com.nhomttk.personalworkmanagement.repository.TaskHistoryRepository;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173") // Cho phép Frontend (Vite) truy cập
public class TaskController {

    @Autowired
    private TaskService taskService;

    @Autowired
    private TaskHistoryRepository taskHistoryRepository;

    @Autowired
    private TaskRepository taskRepository;


    @GetMapping("/test-alice")
    public List<Task> getAliceTasks() {
        // Trả về danh sách task của Alice (ID=1) từ MongoDB
        return taskService.getAllTasksForAlice();
    }
    @GetMapping("/{taskId}/history")
    public List<TaskHistory> getTaskHistory(@PathVariable Integer taskId) {
        return taskHistoryRepository.findByTaskIdOrderByChangedAtDesc(taskId);
    }
    @PutMapping("/{taskId}/next")
    public Task moveToNext(@PathVariable Integer taskId) {
    // Gọi hàm xử lý State đã kết hợp Observer mà chúng ta vừa viết
        return taskService.moveTaskToNextStep(taskId);
    }
    @GetMapping("/{taskId}/subtasks")
    public List<Task> getSubtasks(@PathVariable Integer taskId) {
    // Tìm các task có parent_task_id trùng với ID của task hiện tại
    return taskRepository.findByParentId(taskId); 
    }
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public List<Task> importExcel(@RequestParam("file") MultipartFile file) {   
    // Gọi đến service để xử lý file
    return taskService.importTasksFromExcel(file);
}
}