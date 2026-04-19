package com.nhomttk.personalworkmanagement.command;

public interface ICommand {
    Object execute();
    void undo();
}
