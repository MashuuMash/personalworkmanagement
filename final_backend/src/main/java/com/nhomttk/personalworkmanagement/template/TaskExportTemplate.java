package com.nhomttk.personalworkmanagement.template;

import java.util.List;

import com.nhomttk.personalworkmanagement.model.Task;

public abstract class TaskExportTemplate {

    // TEMPLATE METHOD
    public final String export(String email) {
        List<Task> tasks = fetchTasks(email);
        return buildOutput(tasks);
    }

    protected abstract List<Task> fetchTasks(String email);
    protected abstract String buildOutput(List<Task> tasks);
}