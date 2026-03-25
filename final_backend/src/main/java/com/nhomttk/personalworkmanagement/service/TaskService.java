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
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.nhomttk.personalworkmanagement.adapter.ExcelTaskAdapter;
import com.nhomttk.personalworkmanagement.command.AddTaskCommand;
import com.nhomttk.personalworkmanagement.command.DeleteTaskCommand;
import com.nhomttk.personalworkmanagement.command.ICommand;
import com.nhomttk.personalworkmanagement.command.TaskInvoker;
import com.nhomttk.personalworkmanagement.command.UpdateTaskCommand;
import com.nhomttk.personalworkmanagement.event.TaskActionEvent; // Thêm import event
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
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
    private ApplicationEventPublisher eventPublisher;

    @Autowired
    private ExcelTaskAdapter excelAdapter;

    @Autowired
    private TaskInvoker taskInvoker;

    // --- CÁC HÀM GET, CREATE, UPDATE, DELETE GIỮ NGUYÊN NHƯ VỪA CẬP NHẬT ---
    public List<Task> getTasksByEmail(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return taskRepository.findByUserIdAndParentIdIsNullAndStatusNot(user.getId(), "DONE");
    }

    public List<Task> getCompletedTasksByEmail(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return taskRepository.findByUserIdAndParentIdIsNullAndStatus(user.getId(), "DONE");
    }

    public Task createTask(Task taskDto, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Integer nextId = generateNextId();
        ICommand addCmd = new AddTaskCommand(taskRepository, eventPublisher, taskDto, user.getId(), nextId);
        return (Task) taskInvoker.executeCommand(addCmd);
    }

    public Task moveTaskToNextStep(Integer taskId) throws JsonProcessingException {
        Task task = taskRepository.findById(taskId).orElseThrow();
        String oldStatus = task.getStatus();

        UpdateTaskCommand updateCmd = new UpdateTaskCommand(taskRepository, eventPublisher, task, oldStatus);
        task.nextState();
    
        return (Task) taskInvoker.executeCommand(updateCmd);
    }

    public void deleteTask(Integer taskId) {
        ICommand deleteCmd = new DeleteTaskCommand(taskRepository, eventPublisher, taskId);
        taskInvoker.executeCommand(deleteCmd);
    }

    public Task updateTask(Integer taskId, Task details) {
        Task task = taskRepository.findById(taskId).orElseThrow();
        String oldStatus = task.getStatus();

        UpdateTaskCommand updateCmd = new UpdateTaskCommand(taskRepository, eventPublisher, task, oldStatus);

        task.setTitle(details.getTitle());
        task.setDescription(details.getDescription());
        task.setPriority(details.getPriority());
        task.setDeadline(details.getDeadline());
        task.setCategoryId(details.getCategoryId());
        if (details.getStatus() != null) task.setStatus(details.getStatus());

        return (Task) taskInvoker.executeCommand(updateCmd);
    }

    public void undoLastAction() {
        taskInvoker.undo();
    }

    // --- KHÔI PHỤC HÀM IMPORT VÀ CẬP NHẬT LOGIC EVENT ---
    public List<Task> importTasksFromExcel(MultipartFile file, String email) {
        try {
            User user = userRepository.findByEmail(email).orElseThrow();
            List<Map<String, String>> rawData = parseFileToMap(file);
            List<Task> tasksFromAdapter = excelAdapter.convert(rawData);
            
            List<Task> savedTasks = new ArrayList<>();
            Task currentParent = null;

            for (Task t : tasksFromAdapter) {
                t.setUserId(user.getId());
                t.setId(generateNextId());

                if (t.getParentId() == null) {
                    currentParent = taskRepository.save(t);
                    savedTasks.add(currentParent);
                    // Phát event cho Task chính mới import
                    eventPublisher.publishEvent(new TaskActionEvent(currentParent, "IMPORT_TASK", null, currentParent.getStatus()));
                } else if (currentParent != null) {
                    t.setParentId(currentParent.getId());
                    Task savedSub = taskRepository.save(t);
                    savedTasks.add(savedSub);
                    // Phát event cho Subtask mới import
                    eventPublisher.publishEvent(new TaskActionEvent(savedSub, "IMPORT_SUBTASK", null, savedSub.getStatus()));
                }
            }
            return savedTasks;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi Import: " + e.getMessage());
        }
    }

    // --- HÀM RESTORE TASK ---
    public Task restoreTask(Integer taskId) {
        Task task = taskRepository.findById(taskId).orElseThrow();
        String oldStatus = task.getStatus();

        task.setStatus("IN_PROGRESS");
        task.setDeadline(null);
        
        ICommand restoreCmd = new UpdateTaskCommand(taskRepository, eventPublisher, task, oldStatus);
        Task restoredTask = (Task) taskInvoker.executeCommand(restoreCmd);

        List<Task> subtasks = taskRepository.findByParentId(taskId);
        for (Task subtask : subtasks) {
            if ("DONE".equals(subtask.getStatus())) {
                String oldSubStatus = subtask.getStatus();
                subtask.setStatus("IN_PROGRESS");
                ICommand restoreSubCmd = new UpdateTaskCommand(taskRepository, eventPublisher, subtask, oldSubStatus);
                taskInvoker.executeCommand(restoreSubCmd);
            }
        }
        return restoredTask;
    }

    // --- CÁC HÀM HELPER (ID, PARSE, EXPORT) GIỮ NGUYÊN ---
    private Integer generateNextId() {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task lastTask = mongoTemplate.findOne(query, Task.class);
        return (lastTask != null) ? lastTask.getId() + 1 : 1;
    }

    private List<Map<String, String>> parseFileToMap(MultipartFile file) throws Exception {
        List<Map<String, String>> result = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            CSVFormat format = CSVFormat.DEFAULT.builder()
                    .setHeader().setSkipHeaderRecord(true)
                    .setIgnoreHeaderCase(true).setTrim(true).build();
            CSVParser csvParser = new CSVParser(br, format);
            for (CSVRecord csvRecord : csvParser) {
                result.add(csvRecord.toMap());
            }
            csvParser.close();
        }
        return result;
    }

    public String exportTasksToCsv(String email) {
        List<Task> parentTasks = getTasksByEmail(email);
        StringBuilder csv = new StringBuilder("\uFEFF");
        csv.append("Loại,ID,Tiêu đề,Trạng thái,Độ ưu tiên,Hạn chót,Mô tả\n");
        for (Task parent : parentTasks) {
            csv.append("TASK CHÍNH,").append(parent.getId()).append(",")
               .append("\"").append(parent.getTitle()).append("\",")
               .append(parent.getStatus()).append(",")
               .append(parent.getPriority()).append(",")
               .append(parent.getDeadline() != null ? parent.getDeadline() : "").append(",")
               .append("\"").append(parent.getDescription() != null ? parent.getDescription().replace("\n", " ") : "").append("\"\n");

            List<Task> subtasks = taskRepository.findByParentId(parent.getId());
            for (Task sub : subtasks) {
                csv.append("   └─ SUBTASK,").append(sub.getId()).append(",")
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