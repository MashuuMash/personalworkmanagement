package com.nhomttk.personalworkmanagement.strategy;

import org.springframework.data.mongodb.core.query.Query;

public interface TaskSortStrategy {
     void applySort(Query query, String direction);
}
