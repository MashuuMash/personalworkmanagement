package com.nhomttk.personalworkmanagement.adapter;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.ImportTask;
import com.nhomttk.personalworkmanagement.model.Task;
@Component
public class SpreadsheetTaskAdapter implements TaskDataAdapter {

    @Autowired
    private TaskFactory taskFactory;


    @Override
    public List<ImportTask> convert(List<Map<String, String>> rawData) {

        List<ImportTask> allTasks = new ArrayList<>();
        ImportTask lastParent = null;

        for (Map<String, String> row : rawData) {

            String type = row.get("Loại");
            String title = row.get("Tiêu đề");
            String status = row.get("Trạng thái");
            String description = row.get("Mô tả");
            String priority = row.get("Độ ưu tiên");
            String deadlineStr = row.get("Hạn chót");
            String categoryName = row.get("Category");
            String categoryColor = row.get("Color");

            // Parse date
            Date deadline = parseDate(deadlineStr);

            // Create task using factory (but we need to set userId and categoryId later)
            // Since we don't have userId and categoryId at this point, we'll create a basic task
            // and then cast to ImportTask for additional fields
            Task baseTask = taskFactory.createTask(
                title != null ? title.replace("   └─ ", "").trim() : "",
                description,
                null,  // userId will be set in template
                null,  // categoryId will be set in template
                deadline,
                priority
            );
            
            // Create ImportTask and copy fields from base task
            ImportTask task = new ImportTask();
            task.setTitle(baseTask.getTitle());
            task.setDescription(baseTask.getDescription());
            task.setDeadline(baseTask.getDeadline());
            task.setPriority(baseTask.getPriority());
            task.setStatus(baseTask.getStatus());
            
            // Set ImportTask specific fields
            task.setCategoryName(categoryName);
            task.setCategoryColor(categoryColor);

            // ===== TYPE HANDLING =====
            if (type != null && type.toUpperCase().contains("MAIN")) {
                lastParent = task;

            } else if (type != null && type.toUpperCase().contains("SUB") && lastParent != null) {
                task.setParentId(-1); // marker for template

            } else {
                // fallback: treat as parent
                lastParent = task;
            }

            // ===== STATUS (override factory default if provided) =====
            if (status != null) {
                task.setStatus(status);
            }

            allTasks.add(task);
        }

        return allTasks;
    }

    private Date parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty() || dateStr.equalsIgnoreCase("null")) {
            return null;
        }
        
        // Clean the string
        dateStr = dateStr.trim();
        
        // ✅ Primary format for your CSV date: "Fri Apr 10 07:00:00 GMT+07:00 2026"
        try {
            SimpleDateFormat sdf = new SimpleDateFormat("EEE MMM dd HH:mm:ss zzz yyyy", Locale.US);
            Date date = sdf.parse(dateStr);
            System.out.println("✓ Successfully parsed date: " + dateStr + " -> " + date);
            return date;
        } catch (Exception e) {
            System.out.println("Failed with primary format: " + e.getMessage());
        }
        
        // ✅ Fallback formats in case the date format varies
        String[] fallbackFormats = {
            "EEE MMM dd HH:mm:ss zzz yyyy",  // Fri Apr 10 07:00:00 GMT+07:00 2026
            "EEE MMM dd yyyy HH:mm:ss zzz",  // Alternative order
            "yyyy-MM-dd HH:mm:ss",            // 2026-04-10 07:00:00
            "yyyy-MM-dd",                     // 2026-04-10
            "dd/MM/yyyy HH:mm:ss",            // 10/04/2026 07:00:00
            "dd/MM/yyyy",                     // 10/04/2026
            "MM/dd/yyyy HH:mm:ss",            // 04/10/2026 07:00:00
            "MM/dd/yyyy"                      // 04/10/2026
        };
        
        for (String format : fallbackFormats) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(format, Locale.US);
                Date date = sdf.parse(dateStr);
                System.out.println("✓ Successfully parsed with fallback format: " + format + " -> " + date);
                return date;
            } catch (Exception e) {
                // Continue to next format
            }
        }
        
        System.err.println("✗ Invalid date format, could not parse: " + dateStr);
        return null;
    }
}