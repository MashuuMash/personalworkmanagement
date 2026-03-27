package com.nhomttk.personalworkmanagement.template;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.CategoryRepository;


public abstract class TaskExportTemplate {

    @Autowired
    protected CategoryRepository categoryRepository;
    // TEMPLATE METHOD
    public final String export(String email) {
        List<Task> tasks = fetchTasks(email);
        return buildOutput(tasks);
    }

    protected abstract List<Task> fetchTasks(String email);
    protected abstract String buildOutput(List<Task> tasks);
}