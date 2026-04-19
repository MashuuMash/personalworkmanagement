package com.nhomttk.personalworkmanagement.strategy;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Component;

@Component("timeSortStrategy")
public class TimeSortStrategy implements TaskSortStrategy {

    @Override
    public void applySort(Query query, String direction) {
        Sort.Direction dir = "DESC".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        query.with(Sort.by(dir, "deadline"));
    }
}
