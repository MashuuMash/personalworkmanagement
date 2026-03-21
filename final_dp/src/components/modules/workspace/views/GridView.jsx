import React from "react";
import Taskcard from "../../task/Taskcard"

const GridView = ({ tasks, onTaskClick, categories }) => {

  return (
    <div className="grid grid-cols-4 gap-6">

      {tasks.map(task => (
        <Taskcard
          key={task.id}
          task={task}
          onClick={onTaskClick}
          categories={categories}
        />
      ))}
      {tasks.length === 0 && (
        <div className="col-span-full text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
          <p className="text-gray-400 font-medium">Chưa có công việc nào trong danh sách này.</p>
        </div>
      )}

    </div>
  )
}
export default GridView