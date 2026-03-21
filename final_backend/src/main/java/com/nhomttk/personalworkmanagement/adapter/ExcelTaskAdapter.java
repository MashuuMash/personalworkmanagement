package com.nhomttk.personalworkmanagement.adapter;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.factory.TaskFactory;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class ExcelTaskAdapter implements TaskDataAdapter {

    @Override
    public List<Task> convert(List<Map<String, String>> rawData) {
        List<Task> tasks = new ArrayList<>();
        for (Map<String, String> row : rawData) {
            // Sử dụng Factory để tạo Task từ dữ liệu đã được "dịch"
            Task task = TaskFactory.createTask(
                row.get("Title"),       // Cột 'Title' trong Excel
                row.get("Desc"),        // Cột 'Desc' trong Excel
                "1",                      // Hardcode userId = 1 cho Alice
                1,                      // Category mặc định
                null,                   // Deadline xử lý sau
                row.get("Priority")     // Cột 'Priority' trong Excel
            );
            tasks.add(task);
        }
        return tasks;
    }
}