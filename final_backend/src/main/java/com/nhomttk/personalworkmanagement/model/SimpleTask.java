package com.nhomttk.personalworkmanagement.model;

import org.springframework.data.annotation.TypeAlias;
import org.springframework.data.mongodb.core.mapping.Document;

@TypeAlias("SimpleTask")
@Document(collection = "tasks")
public class SimpleTask extends Task {
    public SimpleTask() {
        super();
    }
}
