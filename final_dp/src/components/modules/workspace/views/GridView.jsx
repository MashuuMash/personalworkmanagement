import React from "react";
import Taskcard from "../../task/Taskcard"

const GridView = ({ tasks, onTaskClick }) => {

  return (
    <div className="grid grid-cols-4 gap-6">

      {tasks.map(task => (
        <Taskcard
          key={task.id}
          task={task}
          onClick={onTaskClick}
        />
      ))}

    </div>
  )
}
export default GridView