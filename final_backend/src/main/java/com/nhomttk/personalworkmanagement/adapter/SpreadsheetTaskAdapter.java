package com.nhomttk.personalworkmanagement.adapter;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class SpreadsheetTaskAdapter implements TaskDataAdapter {

    @Override
    public List<Task> convert(List<Map<String, String>> rawData) {
        List<Task> allTasks = new ArrayList<>();
        Task lastParent = null;

        for (Map<String, String> row : rawData) {

   
            String type = row.get("Loại");
            String title = row.get("Tiêu đề");
            String status = row.get("Trạng thái");


            Task task = TaskFactory.createTask(
                    title != null ? title.replace("   └─ ", "").trim() : "",
                    row.get("Mô tả"),
                    null, null,
                    parseDate(row.get("Hạn chót")),
                    row.get("Độ ưu tiên"));

            if (type != null && type.contains("MAIN")) {
                lastParent = task;

            } else if (type != null && type.contains("SUB") && lastParent != null) {
                task.setParentId(-1);

            } else {
                System.out.println("NO TYPE MATCH (treated as parent by default)");
            }

            if (status != null) {
                task.setStatus(status);
            }

            allTasks.add(task);
        }
        return allTasks;
    }

    private java.util.Date parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty() || dateStr.equalsIgnoreCase("null")) {
            return null;
        }
        try {
            // Định dạng yyyy-MM-dd khớp với cách bạn đã Export ở TaskService
            java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
            return sdf.parse(dateStr);
        } catch (Exception e) {
            System.err.println("Lỗi định dạng ngày tại dòng: " + dateStr);
            return null;
        }
    }
}
