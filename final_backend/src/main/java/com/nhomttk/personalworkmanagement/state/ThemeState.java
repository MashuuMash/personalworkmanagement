package com.nhomttk.personalworkmanagement.state;

import java.util.Map;

public interface ThemeState {
    String getThemeName();
    Map<String, String> getColorPalette(); 
}