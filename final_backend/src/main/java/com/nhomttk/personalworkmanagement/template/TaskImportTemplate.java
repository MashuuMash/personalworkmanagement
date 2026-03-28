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

    @Autowired 
    protected TaskRepository taskRepository;

    @Autowired 
    protected UserRepository userRepository;

    @Autowired 
    protected ApplicationEventPublisher eventPublisher;

    @Autowired 
    protected MongoTemplate mongoTemplate;

    @Autowired 
    protected CategoryRepository categoryRepository;

    @Autowired 
    protected SpreadsheetTaskAdapter adapter;

    public final List<Task> importTasks(MultipartFile file, String email) {

        List<Map<String, String>> rawData = parseFile(file);
        List<ImportTask> importTasks = adapter.convert(rawData);
        
        return saveTasks((List<Task>) (List<?>) importTasks, email);
    }

    protected abstract List<Map<String, String>> parseFile(MultipartFile file);
    protected List<Task> saveTasks(List<? extends Task> tasks, String email) {

        User user = userRepository.findByEmail(email).orElseThrow();
        List<Task> existingTasks = taskRepository.findByUserId(user.getId());
        Map<String, Category> categoryMap = categoryRepository.findByUserId(email)
                .stream()
                .collect(Collectors.toMap(
                        c -> (c.getName() + "|" + c.getColor()).toLowerCase(),
                        c -> c));

        List<Task> savedTasks = new ArrayList<>();
        Task currentParent = null;

        for (Task t : tasks) {
            boolean exists = existingTasks.stream().anyMatch(e ->
                    equalsIgnoreCase(e.getTitle(), t.getTitle()) &&
                    equalsIgnoreCase(e.getDescription(), t.getDescription()) &&
                    equalsIgnoreCase(e.getPriority(), t.getPriority())
            );
            if (exists) continue;

            t.setUserId(user.getId());
            t.setId(generateNextId());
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