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
            Date deadline = parseDate(deadlineStr);

            Task baseTask = taskFactory.createTask(
                title != null ? title.replace("   └─ ", "").trim() : "",
                description,
                null,
                null,
                deadline,
                priority
            );
            
            ImportTask task = new ImportTask();
            task.setTitle(baseTask.getTitle());
            task.setDescription(baseTask.getDescription());
            task.setDeadline(baseTask.getDeadline());
            task.setPriority(baseTask.getPriority());
            task.setStatus(baseTask.getStatus());
            
            task.setCategoryName(categoryName);
            task.setCategoryColor(categoryColor);

            if (type != null && type.toUpperCase().contains("MAIN")) {
                lastParent = task;

            } else if (type != null && type.toUpperCase().contains("SUB") && lastParent != null) {
                task.setParentId(-1);
            } else {
                lastParent = task;
            }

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
        
        dateStr = dateStr.trim();
        
        try {
            SimpleDateFormat sdf = new SimpleDateFormat("EEE MMM dd HH:mm:ss zzz yyyy", Locale.US);
            Date date = sdf.parse(dateStr);
            System.out.println("✓ Successfully parsed date: " + dateStr + " -> " + date);
            return date;
        } catch (Exception e) {
            System.out.println("Failed with primary format: " + e.getMessage());
        }
        
        String[] fallbackFormats = {
            "EEE MMM dd HH:mm:ss zzz yyyy",
            "EEE MMM dd yyyy HH:mm:ss zzz",
            "yyyy-MM-dd HH:mm:ss",
            "yyyy-MM-dd",
            "dd/MM/yyyy HH:mm:ss",
            "dd/MM/yyyy",
            "MM/dd/yyyy HH:mm:ss",
            "MM/dd/yyyy" 
        };
        
        for (String format : fallbackFormats) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(format, Locale.US);
                Date date = sdf.parse(dateStr);
                System.out.println("✓ Successfully parsed with fallback format: " + format + " -> " + date);
                return date;
            } catch (Exception e) {
            }
        }
        
        System.err.println("✗ Invalid date format, could not parse: " + dateStr);
        return null;
    }
}