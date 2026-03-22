package com.nhomttk.personalworkmanagement.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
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
            .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
    
    // Chỉ lấy những task có parentId là null (nghĩa là Task chính)
    return taskRepository.findByUserIdAndParentIdIsNull(user.getId()); 
}

    // 2. Tạo Task mới từ Object (Dùng cho TaskModal trên Frontend)
    public Task createTask(Task task, String email) {
    User user = userRepository.findByEmail(email).orElseThrow();
    task.setUserId(user.getId());
    task.setId(generateNextId());
    task.setStatus("TODO");
    
    Task savedTask = taskRepository.save(task);

    // LOGIC TỰ ĐỘNG CHUYỂN TRẠNG THÁI CHA
    if (savedTask.getParentId() != null) {
        taskRepository.findById(savedTask.getParentId()).ifPresent(parent -> {
            // Nếu cha đang là TODO, chuyển ngay sang IN_PROGRESS
            if ("TODO".equals(parent.getStatus())) {
                String oldStatus = parent.getStatus();
                parent.setStatus("IN_PROGRESS");
                
                // QUAN TRỌNG: Phải save lại Task cha vào DB
                taskRepository.save(parent); 
                
                // Ghi log lịch sử cho Task cha
                historyObserver.onTaskAction(parent, "UPDATE_STATUS", oldStatus, "IN_PROGRESS");
            }
        });
    }

    // Ghi log cho việc tạo Subtask
    String action = (savedTask.getParentId() != null) ? "ADD_SUBTASK" : "CREATE_TASK";
    historyObserver.onTaskAction(savedTask, action, null, "TODO");
    
    return savedTask;
}

    // 3. Chuyển trạng thái Task (State Pattern kết hợp Observer)
public Task moveTaskToNextStep(Integer taskId) throws JsonProcessingException {
    Task task = taskRepository.findById(taskId).orElseThrow();
    
    // Lưu lại trạng thái cũ trước khi chuyển
    String oldStatus = task.getStatus();
    
    // Gọi logic chuyển trạng thái của State Pattern
    task.nextState();
    
    // XÁC ĐỊNH ACTION (Chìa khóa để Frontend hiển thị khác nhau)
    String action;
    if (task.getParentId() != null) {
        // Nếu là con và vừa chuyển sang DONE
        action = "DONE".equals(task.getStatus()) ? "SUBTASK_DONE" : "SUBTASK_UPDATE";
    } else {
        // Nếu là Task chính
        action = "UPDATE_STATUS";
    }

    // Gửi log cho Observer
    historyObserver.onTaskAction(task, action, oldStatus, task.getStatus());
    
    return taskRepository.save(task);
}

    // 4. Xóa Task
    public void deleteTask(Integer taskId) {
    taskRepository.findById(taskId).ifPresent(task -> {
        // Ghi log trước khi xóa
        String action = (task.getParentId() != null) ? "DELETE_SUBTASK" : "DELETE_TASK";
        historyObserver.onTaskAction(task, action, task.getStatus(), null);
    });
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
    
    // Ghi đè trạng thái nếu cần (Ví dụ khi ép từ DONE về TODO)
    if(details.getStatus() != null) task.setStatus(details.getStatus());

    Task saved = taskRepository.save(task);
    
    // Ghi log: Nếu là subtask thì log khác, task chính log khác
    String action = (saved.getParentId() != null) ? "SUBTASK_UPDATE" : "UPDATE_INFO";
    historyObserver.onTaskAction(saved, action, null, saved.getStatus());
    
    return saved;
}

    // 6. Import Task (Adapter Pattern)
    public List<Task> importTasksFromExcel(MultipartFile file, String email) {
    try {
        User user = userRepository.findByEmail(email).orElseThrow();
        List<Map<String, String>> rawData = parseFileToMap(file);
        List<Task> tasksFromAdapter = excelAdapter.convert(rawData);
        
        List<Task> savedTasks = new ArrayList<>();
        Task currentParent = null;

        for (Task t : tasksFromAdapter) {
            t.setUserId(user.getId());
            t.setId(generateNextId()); // Cấp ID mới cho mọi task import

            if (t.getParentId() == null) {
                // Đây là Task chính
                currentParent = taskRepository.save(t); // Lưu cha trước để có ID
                savedTasks.add(currentParent);
            } else {
                // Đây là Subtask
                if (currentParent != null) {
                    t.setParentId(currentParent.getId()); // Gắn ID thực tế vừa tạo
                    savedTasks.add(taskRepository.save(t));
                }
            }
        }
        return savedTasks;
    } catch (Exception e) {
        throw new RuntimeException("Lỗi Import: " + e.getMessage());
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
    
    // Sử dụng InputStreamReader với mã hóa UTF-8
    try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
        
        // CẬP NHẬT Ở ĐÂY: Thêm .setAllowDuplicateHeaderNames(true) hoặc quan trọng nhất là 
        // đảm bảo thư viện nhận diện đúng định dạng
        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

        CSVParser csvParser = new CSVParser(br, format);
        
        for (CSVRecord csvRecord : csvParser) {
            // Chuyển đổi từng dòng thành Map để Adapter xử lý
            result.add(csvRecord.toMap());
        }
        csvParser.close();
    }
    return result;
}
public String exportTasksToCsv(String email) {
    List<Task> parentTasks = getTasksByEmail(email); // Lấy danh sách Task chính
    StringBuilder csv = new StringBuilder("\uFEFF"); // Thêm BOM để sửa lỗi font Tiếng Việt
    
    // Thêm cột "Loại" để dễ lọc trong Excel
    csv.append("Loại,ID,Tiêu đề,Trạng thái,Độ ưu tiên,Hạn chót,Mô tả\n");

    for (Task parent : parentTasks) {
        // Ghi Task chính
        csv.append("TASK CHÍNH,")
           .append(parent.getId()).append(",")
           .append("\"").append(parent.getTitle()).append("\",")
           .append(parent.getStatus()).append(",")
           .append(parent.getPriority()).append(",")
           .append(parent.getDeadline() != null ? parent.getDeadline() : "").append(",")
           .append("\"").append(parent.getDescription() != null ? parent.getDescription().replace("\n", " ") : "").append("\"\n");

        // Tìm các Subtasks của Task chính này
        List<Task> subtasks = taskRepository.findByParentId(parent.getId());
        
        for (Task sub : subtasks) {
    // 2. Các logic bên trong giữ nguyên vì sub bây giờ là một đối tượng Task
    csv.append("   └─ SUBTASK,")
       .append(sub.getId()).append(",")
       .append("\"   ").append(sub.getTitle()).append("\",")
       .append(sub.getStatus()).append(",")
       .append(sub.getPriority()).append(",")
       .append(sub.getDeadline() != null ? sub.getDeadline() : "").append(",")
       .append("\"").append(sub.getDescription() != null ? sub.getDescription().replace("\n", " ") : "").append("\"\n");
}
    }
    return csv.toString();
}

}