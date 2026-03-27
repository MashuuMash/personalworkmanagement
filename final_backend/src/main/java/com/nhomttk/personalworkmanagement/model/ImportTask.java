package com.nhomttk.personalworkmanagement.model;

public class ImportTask extends Task {

    private String categoryName;
    private String categoryColor;

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
}