package com.nhomttk.personalworkmanagement.command;

import java.util.Stack;

import org.springframework.stereotype.Component;

@Component
public class TaskInvoker {
    
    // Ngăn xếp lưu trữ các lệnh đã thực hiện
    private final Stack<ICommand> history = new Stack<>();

    public Object executeCommand(ICommand command) {
        Object result = command.execute();
        
        // Chỉ lưu vào lịch sử các lệnh Update (để Undo trạng thái) như bạn yêu cầu
        if (command instanceof UpdateTaskCommand) {
            history.push(command);
        }
        return result;
    }

    public void undo() {
        if (!history.isEmpty()) {
            ICommand cmd = history.pop();
            cmd.undo(); // Gọi hàm hoàn tác của lệnh cuối cùng
        }
    }
}