package com.nhomttk.personalworkmanagement.model;

import java.util.Map;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import com.nhomttk.personalworkmanagement.state.DarkThemeState;
import com.nhomttk.personalworkmanagement.state.LightThemeState;
import com.nhomttk.personalworkmanagement.state.ThemeState;

@Document(collection = "configs")
public class UserConfig {
    @Id
    private String id;

    @Field("user_id")
    private String userId;

    private String theme;

    @Transient
    private ThemeState themeState;
    
    public UserConfig() {}

    public UserConfig(String userId, String theme) {
        this.userId = userId;
        this.theme = theme;
    }

    public String getId() { 
        return id; 
    }

    public void setId(String id) { 
        this.id = id; 
    }

    public String getUserId() { 
        return userId; 
    }

    public void setUserId(String userId) { 
        this.userId = userId; 
    }

    public String getTheme() { 
        return theme; 
    }
    
    public void setTheme(String theme) { 
        this.theme = theme; 
    }

    public void applyState() {
        if ("DARK".equals(this.theme)) {
            this.themeState = new DarkThemeState();
        } else {
            this.themeState = new LightThemeState();
        }
    }

    public Map<String, String> fetchColors() {
        if (themeState == null) applyState();
        return themeState.getColorPalette();
    }
}