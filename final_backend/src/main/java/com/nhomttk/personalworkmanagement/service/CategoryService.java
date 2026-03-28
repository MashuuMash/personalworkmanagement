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
        // Lấy dữ liệu cũ từ Database để tránh ghi đè làm mất metadata như createdAt
        Category existingCategory = categoryRepository.findById(id).orElse(null);
        if (existingCategory != null) {
            // Kiểm tra bảo mật: Không cho phép chỉnh sửa category của người khác
            if (!existingCategory.getUserId().equals(category.getUserId())) {
                throw new RuntimeException("Không có quyền chỉnh sửa");
            }
            // Cập nhật có chọn lọc các trường cho phép thay đổi
            existingCategory.setName(category.getName());
            existingCategory.setColor(category.getColor());
            return categoryRepository.save(existingCategory);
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
