package com.nhomttk.personalworkmanagement.adapter;

import java.util.List;
import java.util.Map;

import com.nhomttk.personalworkmanagement.model.ImportTask;
import com.nhomttk.personalworkmanagement.model.Task;

public interface TaskDataAdapter {
    // Chuyển đổi danh sách dữ liệu thô (Map) thành danh sách Task
    public List<ImportTask> convert(List<Map<String, String>> rawData);
}