package com.nhomttk.personalworkmanagement.command;

import java.util.Stack;

import org.springframework.stereotype.Component;

@Component
public class TaskInvoker {

    private final Stack<ICommand> undoStack = new Stack<>();

    public Object executeCommand(ICommand command) {
        Object result = command.execute();
        
        undoStack.push(command);
        
        if (undoStack.size() > 20) {
            undoStack.remove(0);
        }
        
        return result;
    }

    public void undo() {
        if (!undoStack.isEmpty()) {
            ICommand lastCommand = undoStack.pop();
            lastCommand.undo();
        }
    }
    
    public boolean canUndo() {
        return !undoStack.isEmpty();
    }
}