package com.nhomttk.personalworkmanagement.template;

import java.util.*;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.adapter.SpreadsheetTaskAdapter;
import com.nhomttk.personalworkmanagement.event.TaskActionEvent;
import com.nhomttk.personalworkmanagement.model.Category;
import com.nhomttk.personalworkmanagement.model.ImportTask;
import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.model.User;
import com.nhomttk.personalworkmanagement.repository.CategoryRepository;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;

public abstract class TaskImportTemplate {

    @Autowired protected TaskRepository taskRepository;
    @Autowired protected UserRepository userRepository;
    @Autowired protected ApplicationEventPublisher eventPublisher;
    @Autowired protected MongoTemplate mongoTemplate;
    @Autowired protected CategoryRepository categoryRepository;

    // ✅ ADAPTER injected (CORE FIX)
    @Autowired protected SpreadsheetTaskAdapter adapter;

    // ===== TEMPLATE METHOD =====
    public final List<Task> importTasks(MultipartFile file, String email) {

        List<Map<String, String>> rawData = parseFile(file);

        // ✅ ALWAYS use adapter here (no subclass override)
        List<ImportTask> importTasks = adapter.convert(rawData);
        
        // ✅ Cast to List<Task> since ImportTask extends Task
        return saveTasks((List<Task>) (List<?>) importTasks, email);
    }

    // ONLY parsing differs per format
    protected abstract List<Map<String, String>> parseFile(MultipartFile file);

    // ===== FIXED SAVE LOGIC =====
    // ✅ Updated to accept any List that extends Task
    protected List<Task> saveTasks(List<? extends Task> tasks, String email) {

        User user = userRepository.findByEmail(email).orElseThrow();

        // ===== PRELOAD TASKS =====
        List<Task> existingTasks = taskRepository.findByUserId(user.getId());

        // ===== PRELOAD CATEGORIES (KEY = name|color) =====
        Map<String, Category> categoryMap = categoryRepository.findByUserId(email)
                .stream()
                .collect(Collectors.toMap(
                        c -> (c.getName() + "|" + c.getColor()).toLowerCase(),
                        c -> c));

        List<Task> savedTasks = new ArrayList<>();
        Task currentParent = null;

        for (Task t : tasks) {

            // ===== 1. DUPLICATE CHECK =====
            boolean exists = existingTasks.stream().anyMatch(e ->
                    equalsIgnoreCase(e.getTitle(), t.getTitle()) &&
                    equalsIgnoreCase(e.getDescription(), t.getDescription()) &&
                    equalsIgnoreCase(e.getPriority(), t.getPriority())
            );

            if (exists) continue;

            t.setUserId(user.getId());
            t.setId(generateNextId());

            // ===== 2. CATEGORY RESOLUTION =====
            // Check if this is an ImportTask with category fields
            if (t instanceof ImportTask) {
                ImportTask importTask = (ImportTask) t;
                String categoryName = importTask.getCategoryName();
                String categoryColor = importTask.getCategoryColor();
                
                if (categoryName != null && categoryColor != null) {
                    String key = (categoryName + "|" + categoryColor).toLowerCase();
                    Category category = categoryMap.get(key);

                    if (category == null) {
                        category = new Category();
                        category.setName(categoryName);
                        category.setColor(categoryColor);
                        category.setUserId(email);

                        category = categoryRepository.save(category);
                        categoryMap.put(key, category);
                    }

                    t.setCategoryId(category.getId());
                }
            }

            // ===== 3. SAVE (PARENT/SUBTASK) =====
            if (t.getParentId() == null) {

                currentParent = taskRepository.save(t);
                savedTasks.add(currentParent);

                eventPublisher.publishEvent(
                        new TaskActionEvent(currentParent, "IMPORT_TASK", null, currentParent.getStatus()));

            } else if (currentParent != null) {

                t.setParentId(currentParent.getId());

                Task savedSub = taskRepository.save(t);
                savedTasks.add(savedSub);

                eventPublisher.publishEvent(
                        new TaskActionEvent(savedSub, "IMPORT_SUBTASK", null, savedSub.getStatus()));
            }
        }

        return savedTasks;
    }

    // ===== ID =====
    private synchronized Integer generateNextId() {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "id")).limit(1);
        Task last = mongoTemplate.findOne(query, Task.class);
        return (last != null) ? last.getId() + 1 : 1;
    }

    private boolean equalsIgnoreCase(String a, String b) {
        if (a == null && b == null) return true;
        if (a == null || b == null) return false;
        return a.trim().equalsIgnoreCase(b.trim());
    }
}