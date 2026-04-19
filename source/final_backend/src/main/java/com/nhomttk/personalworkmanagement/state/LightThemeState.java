package com.nhomttk.personalworkmanagement.state;

import java.util.HashMap;
import java.util.Map;

public class LightThemeState implements ThemeState {
    @Override
    public String getThemeName() { return "LIGHT"; }

    @Override
    public Map<String, String> getColorPalette() {
        Map<String, String> colors = new HashMap<>();
        colors.put("background", "#ffffff");
        colors.put("text", "#1f2937");
        colors.put("sidebar", "#ffffff");
        return colors;
    }
}