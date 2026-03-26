package com.nhomttk.personalworkmanagement.state;

import java.util.HashMap;
import java.util.Map;

public class DarkThemeState implements ThemeState {
    @Override
    public String getThemeName() { return "DARK"; }

    @Override
    public Map<String, String> getColorPalette() {
        Map<String, String> colors = new HashMap<>();
        colors.put("background", "#0f172a");
        colors.put("text", "#f9fafb");
        colors.put("sidebar", "#1e293b");
        return colors;
    }
}