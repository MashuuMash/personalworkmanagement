package com.nhomttk.personalworkmanagement.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.nhomttk.personalworkmanagement.model.Category;
import com.nhomttk.personalworkmanagement.repository.CategoryRepository;
import com.nhomttk.personalworkmanagement.repository.TaskRepository;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private TaskRepository taskRepository;

    public List<Category> getCategoriesByUserId(String userId) {
        return categoryRepository.findByUserId(userId);
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    public Category updateCategory(String id, Category category) {
        if (categoryRepository.existsById(id)) {
            category.setId(id);
            return categoryRepository.save(category);
        }
        return null;
    }

    public void deleteCategory(String id, String userId) {
        categoryRepository.deleteByIdAndUserId(id, userId);
    }

    public long getTaskCountByCategory(Integer categoryId) {
        return taskRepository.countByCategoryIdAndParentIdIsNull(categoryId);
    }

    public long getTaskCountByCategory(String categoryId) {
        if (categoryId == null || categoryId.isBlank()) {
            return 0;
        }

        long count = taskRepository.countByCategoryIdAndParentIdIsNull(categoryId);
        if (count > 0) {
            return count;
        }

        try {
            Integer numericId = Integer.valueOf(categoryId);
            return taskRepository.countByCategoryIdAndParentIdIsNull(numericId);
        } catch (NumberFormatException ex) {
            // categoryId không phải số -> chỉ dùng query với chuỗi
            return 0;
        }
    }
}
