package com.nhomttk.personalworkmanagement.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.adapter.ExcelTaskAdapter;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.observer.HistoryObserver;
import com.nhomttk.personalworkmanagement.repository.TaskRepository; // Đảm bảo import đúng model của bạn
import com.nhomttk.personalworkmanagement.repository.UserRepository;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired 
    private UserRepository userRepository;

    @Autowired
    private MongoTemplate mongoTemplate;
    
    @Autowired
    private HistoryObserver historyObserver;

    @Autowired
    private ExcelTaskAdapter excelAdapter;

    // 1. Lấy tất cả Task theo Email (Dùng cho Workspace thực tế)
    public List<Task> getTasksByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với email: " + email));
        return taskRepository.findByUserId(user.getId()); // user.getId() trả về String ObjectId
    }

    // 2. Tạo Task mới từ Object (Dùng cho TaskModal trên Frontend)
    public Task createTask(Task task, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Gán userId thực tế từ DB vào task
        task.setUserId(user.getId()); 
        
        // Logic tự động tăng ID kiểu Integer cho Task (giữ nguyên cấu trúc cũ của bạn)
        task.setId(generateNextId());
        task.setStatus("TODO");
        
        Task savedTask = taskRepository.save(task);

        // Ghi log lịch sử (Observer Pattern)
        historyObserver.onTaskAction(savedTask, "CREATE", null, "TODO");
        
        return savedTask;
    }

    // 3. Chuyển trạng thái Task (State Pattern kết hợp Observer)
    public Task moveTaskToNextStep(Integer taskId) {
        Task task = taskRepository.findById(taskId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy Task ID: " + taskId));
        
        String oldStatus = task.getStatus();
        task.nextState(); // State Pattern xử lý logic chuyển trạng thái [cite: 147]
        String newStatus = task.getStatus();

        Task savedTask = taskRepository.save(task);

        // Tự động ghi log vào task_history
        historyObserver.onTaskAction(savedTask, "UPDATE_STATUS", oldStatus, newStatus);

        return savedTask;
    }

    // 4. Xóa Task
    public void deleteTask(Integer taskId) {
        taskRepository.deleteById(taskId);
    }

    // 5. Cập nhật thông tin Task (Sửa)
    public Task updateTask(Integer taskId, Task details) {
        Task task = taskRepository.findById(taskId).orElseThrow();
        task.setTitle(details.getTitle());
        task.setDescription(details.getDescription());
        task.setPriority(details.getPriority());
        task.setDeadline(details.getDeadline());
        task.setCategoryId(details.getCategoryId());
        return taskRepository.save(task);
    }

    // 6. Import Task (Adapter Pattern)
    public List<Task> importTasksFromExcel(MultipartFile file) {
        try {
            List<Map<String, String>> rawData = parseFileToMap(file);
            List<Task> tasksToSave = excelAdapter.convert(rawData);
            return taskRepository.saveAll(tasksToSave);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi xử lý file: " + e.getMessage());
        }
    }

    // Hàm bổ trợ: Tạo ID tự tăng
    private Integer generateNextId() {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task lastTask = mongoTemplate.findOne(query, Task.class);
        return (lastTask != null) ? lastTask.getId() + 1 : 1;
    }

    private List<Map<String, String>> parseFileToMap(MultipartFile file) throws Exception {
        List<Map<String, String>> result = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            String[] headers = null;
            while ((line = br.readLine()) != null) {
                String[] values = line.split(","); 
                if (headers == null) {
                    headers = values;
                    continue;
                }
                Map<String, String> row = new HashMap<>();
                for (int i = 0; i < headers.length && i < values.length; i++) {
                    row.put(headers[i].trim(), values[i].trim());
                }
                result.add(row);
            }
        }
        return result;
    }
}