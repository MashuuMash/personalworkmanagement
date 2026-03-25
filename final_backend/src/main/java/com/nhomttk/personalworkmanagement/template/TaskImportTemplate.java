package com.nhomttk.personalworkmanagement.template;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;

public abstract class TaskImportTemplate {

    @Autowired
    protected TaskRepository taskRepository;
    @Autowired
    protected UserRepository userRepository;
    @Autowired
    protected ApplicationEventPublisher eventPublisher;
    @Autowired
    protected MongoTemplate mongoTemplate;

    // ===== TEMPLATE METHOD =====
    public final List<Task> importTasks(MultipartFile file, String email) {
        List<Map<String, String>> rawData = parseFile(file);
        List<Task> tasks = convertData(rawData);
        return saveTasks(tasks, email);
    }

    protected abstract List<Map<String, String>> parseFile(MultipartFile file);

    protected abstract List<Task> convertData(List<Map<String, String>> rawData);

    // ===== FIXED SAVE LOGIC (MATCH OLD VERSION) =====
    protected List<Task> saveTasks(List<Task> tasks, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();

        List<Task> savedTasks = new ArrayList<>();
        Task currentParent = null;

        for (Task t : tasks) {
            t.setUserId(user.getId());
            t.setId(generateNextId());

            if (t.getParentId() == null) {
                currentParent = taskRepository.save(t);
                savedTasks.add(currentParent);
                // Phát event cho Task chính mới import
                eventPublisher.publishEvent(
                        new TaskActionEvent(currentParent, "IMPORT_TASK", null, currentParent.getStatus()));
            } else if (currentParent != null) {
                t.setParentId(currentParent.getId());
                Task savedSub = taskRepository.save(t);
                savedTasks.add(savedSub);
                // Phát event cho Subtask mới import
                eventPublisher
                        .publishEvent(new TaskActionEvent(savedSub, "IMPORT_SUBTASK", null, savedSub.getStatus()));
            }
        }
        return savedTasks;

    }

    // ===== ID GENERATION =====
    private synchronized Integer generateNextId() {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task last = mongoTemplate.findOne(query, Task.class);
        return (last != null) ? last.getId() + 1 : 1;
    }
}