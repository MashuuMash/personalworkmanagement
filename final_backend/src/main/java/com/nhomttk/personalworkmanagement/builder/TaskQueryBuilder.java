package com.nhomttk.personalworkmanagement.builder;
import java.util.List;

import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

public class TaskQueryBuilder {
    
    private final Query query;

    public TaskQueryBuilder() {
        this.query = new Query();
    }

    public TaskQueryBuilder withBaseConditions(String userId) {
        this.query.addCriteria(Criteria.where("userId").is(userId).and("parentId").isNull());
        return this;
    }

    public TaskQueryBuilder withStatus(String status) {
        if (StringUtils.hasText(status)) {
            this.query.addCriteria(Criteria.where("status").is(status));
        }
        return this;
    }

    public TaskQueryBuilder withPriority(String priority) {
        if (StringUtils.hasText(priority)) {
            this.query.addCriteria(Criteria.where("priority").is(priority));
        }
        return this;
    }

    public TaskQueryBuilder withCategoryIds(List<?> categoryIds) {
        if (!CollectionUtils.isEmpty(categoryIds)) {
            this.query.addCriteria(Criteria.where("categoryId").in(categoryIds));
        }
        return this;
    }

    public Query build() {
        return this.query;
    }
}
