package com.nhomttk.personalworkmanagement.dto;

import java.util.List;

import lombok.Data;

@Data
public class TaskFilterDto {
    private String status;
    private String priority;
    private List<String> categoryIds;
    
    // Sử dụng "ASC" hoặc "DESC"
    private String sortTime;
    private String sortAlpha;
}
