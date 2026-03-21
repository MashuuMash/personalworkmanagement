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
        return taskRepository.countByCategoryId(categoryId);
    }
}
