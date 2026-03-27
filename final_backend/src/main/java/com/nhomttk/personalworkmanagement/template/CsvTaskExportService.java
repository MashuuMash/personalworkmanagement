package com.nhomttk.personalworkmanagement.template;

import java.util.HashMap;
import java.util.List;
import java.util.stream.Collectors;
import com.nhomttk.personalworkmanagement.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;

import java.util.Map;
import com.nhomttk.personalworkmanagement.model.Category;

@Component
public class CsvTaskExportService extends TaskExportTemplate {

    @Autowired
    private TaskRepository taskRepository;
    @Autowired
    private UserRepository userRepository;

    @Override
    protected List<Task> fetchTasks(String email) {
        String userId = userRepository.findByEmail(email).orElseThrow().getId();
        return taskRepository.findByUserIdAndParentIdIsNullAndStatusNot(userId, "DONE");
    }

    @Override
    protected String buildOutput(List<Task> parentTasks) {

        StringBuilder csv = new StringBuilder("\uFEFF");

        csv.append("Loại,Tiêu đề,Trạng thái,Độ ưu tiên,Hạn chót,Mô tả,Category,Color\n");

        // ===== PRELOAD ALL CATEGORIES =====
        // ⚠️ Assuming all tasks belong to same user
        String userId = parentTasks.isEmpty() ? null : parentTasks.get(0).getUserId();
        String catUserId = null;
if (userId != null) {
    catUserId = userRepository.findById(userId)
            .map(User::getEmail)
            .orElse(null);
}

Map<String, Category> categoryMap = new HashMap<>();

if (catUserId != null) {
    categoryMap = categoryRepository.findByUserId(catUserId)
            .stream()
            .collect(Collectors.toMap(Category::getId, c -> c));
}
        if (userId != null) {
            categoryMap = categoryRepository.findByUserId(catUserId)
                    .stream()
                    .collect(Collectors.toMap(Category::getId, c -> c));
        }

        // ===== BUILD CSV =====
        for (Task parent : parentTasks) {

            String[] cat = getCategoryInfo(categoryMap, parent.getCategoryId());

            csv.append("MAINTASK,")
                    .append("\"").append(parent.getTitle()).append("\",")
                    .append(parent.getStatus()).append(",")
                    .append(parent.getPriority()).append(",")
                    .append(parent.getDeadline()).append(",")
                    .append("\"").append(parent.getDescription()).append("\",")
                    .append(cat[0]).append(",")
                    .append(cat[1]).append("\n");

            List<Task> subs = taskRepository.findByParentId(parent.getId());

            for (Task sub : subs) {

                String[] subCat = getCategoryInfo(categoryMap, sub.getCategoryId());

                csv.append("   └─ SUBTASK,")
                        .append("\"   ").append(sub.getTitle()).append("\",")
                        .append(sub.getStatus()).append(",")
                        .append(sub.getPriority()).append(",")
                        .append(sub.getDeadline()).append(",")
                        .append("\"").append(sub.getDescription()).append("\",")
                        .append(subCat[0]).append(",")
                        .append(subCat[1]).append("\n");
            }
        }

        return csv.toString();
    }

    private String[] getCategoryInfo(Map<String, Category> map, String categoryId) {

        if (categoryId == null)
            return new String[] { "", "" };

        Category c = map.get(categoryId);

        if (c == null)
            return new String[] { "", "" };

        return new String[] { c.getName(), c.getColor() };
    }
}