package com.nhomttk.personalworkmanagement.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Date;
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
import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.observer.HistoryObserver;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

@Service
public class TaskService {
    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private MongoTemplate mongoTemplate;
    
    @Autowired
    private HistoryObserver historyObserver;

    @Autowired
private ExcelTaskAdapter excelAdapter;

    public List<Task> getAllTasksForAlice() {
        // Tạm thời hardcode userId = 1 cho Alice để test
        return taskRepository.findByUserId(1);
    }

    public Task createNewTask(String title, String description, Integer categoryId, Date deadline, String priority) {
        Task task = TaskFactory.createTask(title, description, 1, categoryId, deadline, priority);
        
        // 2. Logic tự động tăng ID cho Integer _id
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task lastTask = mongoTemplate.findOne(query, Task.class);
        int nextId = (lastTask != null) ? lastTask.getId() + 1 : 1;
        task.setId(nextId);

        Task savedTask = taskRepository.save(task);

        historyObserver.onTaskAction(savedTask, "CREATE", null, "TODO");
        // 3. Lưu vào DB
        return savedTask;
    }

    public Task moveTaskToNextStep(Integer taskId) {
    // Đảm bảo dùng Integer cho taskId để khớp với Repository
    Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Task"));
    
    String oldStatus = task.getStatus();
    task.nextState(); // State Pattern xử lý logic chuyển trạng thái
    String newStatus = task.getStatus();

    Task savedTask = taskRepository.save(task);

    // Observer tự động ghi log vào task_history
    historyObserver.onTaskAction(savedTask, "UPDATE_STATUS", oldStatus, newStatus);

    return savedTask;
}
    public List<Task> importTasksFromExcel(MultipartFile file) {
        try {
            // 1. Chuyển đổi file thô thành dữ liệu Map trung gian
            List<Map<String, String>> rawData = parseFileToMap(file);
            
            // 2. Sử dụng Adapter để "dịch" dữ liệu sang đối tượng Task
            List<Task> tasksToSave = excelAdapter.convert(rawData);
            
            // 3. Lưu vào MongoDB
            return taskRepository.saveAll(tasksToSave);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi xử lý file: " + e.getMessage());
        }
    }

    private List<Map<String, String>> parseFileToMap(MultipartFile file) throws Exception {
        List<Map<String, String>> result = new ArrayList<>();
        
        // Đọc dữ liệu từ luồng (Stream) của file được tải lên
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            String[] headers = null;

            while ((line = br.readLine()) != null) {
                // Tách các giá trị bằng dấu phẩy (định dạng CSV)
                String[] values = line.split(","); 
                
                if (headers == null) {
                    headers = values; // Dòng đầu tiên là tiêu đề (TieuDe, MoTa, DoUuTien)
                    continue;
                }

                Map<String, String> row = new HashMap<>();
                for (int i = 0; i < headers.length && i < values.length; i++) {
                    // Xóa khoảng trắng thừa và đưa vào Map
                    row.put(headers[i].trim(), values[i].trim());
                }
                result.add(row);
            }
        }
        return result;
    }
}