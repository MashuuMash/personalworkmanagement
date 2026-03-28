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
import com.nhomttk.personalworkmanagement.command.TaskInvoker;
import com.nhomttk.personalworkmanagement.dto.TaskFilterDto;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.TaskHistory;
import com.nhomttk.personalworkmanagement.repository.TaskHistoryRepository;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.service.JwtUtil;
import com.nhomttk.personalworkmanagement.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @Autowired
    private TaskHistoryRepository taskHistoryRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private TaskInvoker taskInvoker;

    // 1. Lấy danh sách Task chính (Chưa hoàn thành)
    @GetMapping("/me")
    public List<Task> getMyTasks(@CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.getTasksByEmail(email);
    }

    // 2. Lấy danh sách Task đã hoàn thành
    @GetMapping("/completed")
    public List<Task> getCompletedTasks(@CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.getCompletedTasksByEmail(email);
    }

    // 3. Thêm mới Task (Event sẽ được phát từ Service -> AddTaskCommand)
    @PostMapping
    public Task addTask(@RequestBody Task task, @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.createTask(task, email);
    }

    // 4. Cập nhật thông tin chi tiết Task
    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Integer id, @RequestBody Task details) {
        return taskService.updateTask(id, details); 
    }

    // 5. Khôi phục Task từ trạng thái DONE về IN_PROGRESS
    @PutMapping("/{id}/restore")
    public Task restoreTask(@PathVariable Integer id) {
        return taskService.restoreTask(id);
    }

    // 6. Xóa Task
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Integer id) {  
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    // 7. Chuyển trạng thái kế tiếp (Sử dụng State Pattern trong Service)
    @PutMapping("/{taskId}/next")
    public Task moveToNext(@PathVariable Integer taskId) {
        try {
            return taskService.moveTaskToNextStep(taskId);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Lỗi xử lý dữ liệu trạng thái");
        }
    }

    // 8. Hoàn tác (Undo) thao tác cuối cùng
    @PostMapping("/undo")
    public ResponseEntity<String> undoLastAction() {
        if (taskInvoker.canUndo()) {
            taskInvoker.undo();
            return ResponseEntity.ok("Đã hoàn tác thao tác cuối cùng thành công");
        } else {
            return ResponseEntity.badRequest().body("Không còn thao tác nào để hoàn tác");
        }
    }

    // 9. Lọc công việc thông minh (Builder Pattern & Strategy Pattern)
    @PostMapping("/filter")
    public List<Task> filterTasks(@RequestBody TaskFilterDto filterDto, @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.getSmartFilteredTasks(email, filterDto);
    }

    // --- Các endpoint bổ trợ dữ liệu ---

    @GetMapping("/{taskId}/history")
    public List<TaskHistory> getTaskHistory(@PathVariable Integer taskId) {
        return taskHistoryRepository.findByTaskIdOrderByChangedAtDesc(taskId);
    }

    @GetMapping("/{taskId}/subtasks")
    public List<Task> getSubtasks(@PathVariable Integer taskId) {
        return taskRepository.findByParentId(taskId);
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public List<Task> importExcel(@RequestParam("file") MultipartFile file, @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        return taskService.importTasks(file, email); 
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