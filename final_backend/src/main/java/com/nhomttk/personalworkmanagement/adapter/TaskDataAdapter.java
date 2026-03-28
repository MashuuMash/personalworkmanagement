package com.nhomttk.personalworkmanagement.adapter;

import java.util.List;
import java.util.Map;

import com.nhomttk.personalworkmanagement.model.ImportTask;

public interface TaskDataAdapter {
    public List<ImportTask> convert(List<Map<String, String>> rawData);
}