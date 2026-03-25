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
import com.nhomttk.personalworkmanagement.adapter.SpreadsheetTaskAdapter;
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
import com.nhomttk.personalworkmanagement.template.CsvTaskExportService;
import com.nhomttk.personalworkmanagement.template.CsvTaskImportService;
import com.nhomttk.personalworkmanagement.template.ExcelTaskImportService;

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
    private SpreadsheetTaskAdapter taskAdapter;

    @Autowired
    private TaskInvoker taskInvoker;

    @Autowired
    private CsvTaskImportService csvImportService;

    @Autowired
    private ExcelTaskImportService excelImportService;

    @Autowired
    private CsvTaskExportService csvExportService;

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
    public Integer generateNextId() {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task lastTask = mongoTemplate.findOne(query, Task.class);
        return (lastTask != null) ? lastTask.getId() + 1 : 1;
    }

    public List<Task> importTasks(MultipartFile file, String email) {
    String filename = file.getOriginalFilename().toLowerCase();

    if (filename.endsWith(".csv")) {
        return csvImportService.importTasks(file, email);
    } 
    else if (filename.endsWith(".xlsx")) {
        return excelImportService.importTasks(file, email);
    }

    throw new RuntimeException("Unsupported file type");
}

    public String exportTasksToCsv(String email) {
    return csvExportService.export(email);
    }
}