package com.nhomttk.personalworkmanagement.template;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.nhomttk.personalworkmanagement.model.Task;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;
import com.nhomttk.personalworkmanagement.repository.UserRepository;

@Component
public class CsvTaskExportService extends TaskExportTemplate {

    @Autowired private TaskRepository taskRepository;
    @Autowired private UserRepository userRepository;

    @Override
    protected List<Task> fetchTasks(String email) {
        String userId = userRepository.findByEmail(email).orElseThrow().getId();
        return taskRepository.findByUserIdAndParentIdIsNullAndStatusNot(userId, "DONE");
    }

    @Override
    protected String buildOutput(List<Task> parentTasks) {
        StringBuilder csv = new StringBuilder("\uFEFF");

        csv.append("Loại,Tiêu đề,Trạng thái,Độ ưu tiên,Hạn chót,Mô tả\n");

        for (Task parent : parentTasks) {
            csv.append("MAINTASK,")
               .append("\"").append(parent.getTitle()).append("\",")
               .append(parent.getStatus()).append(",")
               .append(parent.getPriority()).append(",")
               .append(parent.getDeadline()).append(",")
               .append("\"").append(parent.getDescription()).append("\"\n");

            List<Task> subs = taskRepository.findByParentId(parent.getId());

            for (Task sub : subs) {
                csv.append("   └─ SUBTASK,")
                   .append("\"   ").append(sub.getTitle()).append("\",")
                   .append(sub.getStatus()).append(",")
                   .append(sub.getPriority()).append(",")
                   .append(sub.getDeadline()).append(",")
                   .append("\"").append(sub.getDescription()).append("\"\n");
            }
        }

        return csv.toString();
    }
}