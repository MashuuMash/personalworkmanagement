package com.nhomttk.personalworkmanagement.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.TaskHistory;
import com.nhomttk.personalworkmanagement.repository.TaskHistoryRepository;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.service.JwtUtil;
import com.nhomttk.personalworkmanagement.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true") // Cho phép Frontend (Vite) truy cập
public class TaskController {

    @Autowired
    private TaskService taskService;

    @Autowired
    private TaskHistoryRepository taskHistoryRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private JwtUtil jwtUtil;

    // 1. Lấy danh sách Task của tôi
    @GetMapping("/me")
    public List<Task> getMyTasks(@CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.getTasksByEmail(email);
    }

    // 2. Thêm mới Task
    @PostMapping
    public Task addTask(@RequestBody Task task, @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.createTask(task, email);
    }

    // 3. Cập nhật Task (Sửa)
    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Integer id, @RequestBody Task details) {
        // THAY ĐỔI: Gọi service thay vì gọi repository trực tiếp
        return taskService.updateTask(id, details); 
    }

    // 4. Xóa Task
    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable Integer id) {  
        // THAY ĐỔI: Gọi service để nó thực hiện log trước khi xóa
        taskService.deleteTask(id);
    }

    @GetMapping("/{taskId}/history")
    public List<TaskHistory> getTaskHistory(@PathVariable Integer taskId) {
        return taskHistoryRepository.findByTaskIdOrderByChangedAtDesc(taskId);
    }

    @PutMapping("/{taskId}/next")
    public Task moveToNext(@PathVariable Integer taskId) {
        try {
            return taskService.moveTaskToNextStep(taskId);
        } catch (JsonProcessingException e) {
            // Xử lý lỗi tại đây, ví dụ in ra log
            e.printStackTrace();
            throw new RuntimeException("Lỗi xử lý dữ liệu JSON");
        }
    }

    @GetMapping("/{taskId}/subtasks")
    public List<Task> getSubtasks(@PathVariable Integer taskId) {
        // Tìm các task có parent_task_id trùng với ID của task hiện tại
        return taskRepository.findByParentId(taskId);
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public List<Task> importExcel(
    @RequestParam("file") MultipartFile file, 
    @CookieValue(value = "jwttoken") String token // Thêm Cookie để lấy danh tính
    ) {
        String email = jwtUtil.getEmailFromToken(token);
        // Truyền thêm email vào service để gán userId cho task mới
        return taskService.importTasksFromExcel(file, email); 
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportTasks(@CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        String csvData = taskService.exportTasksToCsv(email);
    
        byte[] out = csvData.getBytes(StandardCharsets.UTF_8);
    
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=my_tasks.csv")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(out);
    }
}
