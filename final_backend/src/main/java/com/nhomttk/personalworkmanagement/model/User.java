package com.nhomttk.personalworkmanagement.model;

public class User {

    private String fullName;
    private String email;
    private String hashedPassword;

    public User() {
    }

    public User(String fullName, String email, String hashedPassword) {
        this.fullName = fullName;
        this.email = email;
        this.hashedPassword = hashedPassword;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getHashedPassword() {
        return hashedPassword;
    }

    public void setHashedPassword(String hashedPassword) {
        this.hashedPassword = hashedPassword;
    }
}
