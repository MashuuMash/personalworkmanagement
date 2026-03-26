package com.nhomttk.personalworkmanagement.state;

import java.util.Map;

public interface ThemeState {
    String getThemeName();
    // Trả về bộ mã màu hoặc cấu hình chi tiết cho Frontend
    Map<String, String> getColorPalette(); 
}