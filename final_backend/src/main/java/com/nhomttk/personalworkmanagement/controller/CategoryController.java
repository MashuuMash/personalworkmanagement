package com.nhomttk.personalworkmanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nhomttk.personalworkmanagement.model.Category;
import com.nhomttk.personalworkmanagement.service.CategoryService;
import com.nhomttk.personalworkmanagement.service.JwtUtil;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private JwtUtil jwtUtil;

    // Lấy danh sách categories của user hiện tại
    @GetMapping
    public ResponseEntity<List<Category>> getCategories(@CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        List<Category> categories = categoryService.getCategoriesByUserId(email);
        categories.forEach(cat -> cat.setTaskCount(categoryService.getTaskCountByCategory(cat.getId())));
        return ResponseEntity.ok(categories);
    }

    // Tạo category mới
    @PostMapping
    public ResponseEntity<Category> createCategory(@RequestBody Category category,
            @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        category.setUserId(email);
        Category created = categoryService.createCategory(category);
        return ResponseEntity.ok(created);
    }

    // Cập nhật category
    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(@PathVariable String id,
            @RequestBody Category category,
            @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        category.setUserId(email);
        Category updated = categoryService.updateCategory(id, category);
        if (updated != null) {
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    // Xóa category
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable String id,
            @CookieValue(value = "jwttoken") String token) {
        String email = jwtUtil.getEmailFromToken(token);
        categoryService.deleteCategory(id, email);
        return ResponseEntity.noContent().build();
    }

    // Lấy số lượng task của 1 category
    @GetMapping("/{categoryId}/count")
    public ResponseEntity<Map<String, Long>> getTaskCount(@PathVariable String categoryId) {
        long count = categoryService.getTaskCountByCategory(categoryId);
        long catIdLong;
        try {
            catIdLong = Long.parseLong(categoryId);
        } catch (NumberFormatException ex) {
            catIdLong = -1;
        }
        return ResponseEntity.ok(Map.of("categoryId", catIdLong, "taskCount", count));
    }
}
