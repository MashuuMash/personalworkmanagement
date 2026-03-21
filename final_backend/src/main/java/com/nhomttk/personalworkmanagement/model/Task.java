package com.nhomttk.personalworkmanagement.model;

import java.util.Date;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.nhomttk.personalworkmanagement.state.DoneState;
import com.nhomttk.personalworkmanagement.state.InProgressState;
import com.nhomttk.personalworkmanagement.state.TaskState;
import com.nhomttk.personalworkmanagement.state.TodoState;

@Document(collection = "tasks")
public class Task {

    @Id
    private Integer id;
    @Field("user_id")
    private String userId;
    @Field("category_id")
    private Integer categoryId;
    @Field("parent_task_id")
    private Integer parentId;
    private String title;
    private String description;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private Date deadline;
    private String priority;
    private String status;
    private List<String> tags;

    public Task() {
    }

    public String getUserId() {
        return userId;
    }

    public Integer getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getPriority() {
        return priority;
    }

    public Date getDeadline() {
        return deadline;
    }

    public String getStatus() {
        return status;
    }

    public Integer getCategory() {
        return categoryId;
    }

    public List<String> getTags() {
        return tags;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }
    @CreatedDate
    private Date createdAt;

    @LastModifiedDate
    private Date updatedAt;

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public void setDeadline(Date deadline) {
        this.deadline = deadline;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCategory(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    @Transient
    private TaskState taskState;

    // Khởi tạo trạng thái dựa trên String status từ DB
    public void applyState() {
        if ("IN_PROGRESS".equals(this.status)) {
            this.taskState = new InProgressState();
        } else if ("DONE".equals(this.status)) {
            this.taskState = new DoneState();
        } else {
            this.taskState = new TodoState();
        }
    }

    public void nextState() {
        if (this.taskState == null) {
            applyState();
        }
        this.taskState.next(this);
        this.status = this.taskState.getStatusName(); // Cập nhật String để lưu vào DB
    }

    public void setTaskState(TaskState taskState) {
        this.taskState = taskState;
    }

    public Integer getParentId() {
        return parentId;
    }

    public void setParentId(Integer parentId) {
        this.parentId = parentId;
    }
}
