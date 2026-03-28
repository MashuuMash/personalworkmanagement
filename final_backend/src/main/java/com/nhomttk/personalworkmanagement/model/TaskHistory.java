package com.nhomttk.personalworkmanagement.model;

import java.util.Date;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Document(collection = "task_history")
public class TaskHistory {
    @Id
    private String id;

    @Field("task_id")
    private Integer taskId;

    private String action;

    @Field("old_status")
    private String oldStatus;

    @Field("new_status")
    private String newStatus;

    @Field("changed_at")
    private Date changedAt;

    private String description;

    public String getId() { 
        return id; 
    }
    public void setId(String id) { 
        this.id = id; 
    }

    public Integer getTaskId() { 
        return taskId; 
    }

    public void setTaskId(Integer taskId) { 
        this.taskId = taskId; 
    }

    public String getAction() { 
        return action; 
    }

    public void setAction(String action) { 
        this.action = action; 
    }

    public String getOldStatus() { 
        return oldStatus; 
    }

    public void setOldStatus(String oldStatus) { 
        this.oldStatus = oldStatus; 
    }

    public String getNewStatus() { 
        return newStatus; 
    }

    public void setNewStatus(String newStatus) { 
        this.newStatus = newStatus; 
    }

    public Date getChangedAt() { 
        return changedAt; 
    }

    public void setChangedAt(Date changedAt) { 
        this.changedAt = changedAt; 
    }

    public String getDescription() { 
        return description; 
    }

    public void setDescription(String description) { 
        this.description = description; 
    }
}