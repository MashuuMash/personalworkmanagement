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
    List<Task> allTasks = new ArrayList<>();
    Task lastParent = null; // Biến tạm lưu Task chính vừa đọc được

    for (Map<String, String> row : rawData) {
        String type = row.get("Loại"); // Lấy giá trị từ cột "Loại"
        String title = row.get("Tiêu đề");

        // 1. Tạo đối tượng Task cơ bản từ Factory
        Task task = TaskFactory.createTask(
                title.replace("   └─ ", "").trim(), // Xóa ký hiệu thụt lề để lấy tên sạch
                row.get("Mô tả"),
                null, null,
                parseDate(row.get("Hạn chót")), // Hàm bổ trợ parse ngày
                row.get("Độ ưu tiên")
        );

        // 2. Phân loại Task
        if (type != null && type.contains("TASK CHÍNH")) {
            lastParent = task; // Ghi nhớ đây là cha cho các dòng subtask tiếp theo
        } 
        else if (type != null && type.contains("SUBTASK") && lastParent != null) {
            // Gắn parentId của subtask vào ID của task chính vừa tìm thấy
            task.setParentId(lastParent.getId()); 
        }

        if (row.containsKey("Trạng thái")) {
            task.setStatus(row.get("Trạng thái"));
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
