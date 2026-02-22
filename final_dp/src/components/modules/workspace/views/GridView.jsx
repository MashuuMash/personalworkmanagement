import React from "react";
import Taskcard from '../Taskcard'

const GridView = ({tasks}) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {tasks.map((task) => (
                <div key={task.id} className="h-full">
                    <Taskcard task={task} />
                </div>
            ))}
        </div>
    );
}

export default GridView;