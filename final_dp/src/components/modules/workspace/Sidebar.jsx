import React from "react"
import {ChevronLeft, ChevronRight} from 'lucide-react'

const Sidebar = ({isCollapsed, toggleSidebar}) => {
    return (
        <div className={`h-screen bg-gray-700 text-white border-r border-gray-900 ${isCollapsed ? 'w-20' : 'w-64'}`}>
            <button 
            onClick={toggleSidebar}
            className="absolute -right-3 top-6 bg-blue-600 rounded-full p-1">
            {isCollapsed ? <ChevronRight size="16"/> :<ChevronLeft size="16"/>}    
            </button>

            <div className="p-4 flex flex-col gap-4">
            {!isCollapsed && <h1 className="font-bold text-xl">My Workspace</h1>}

                <div className="bg-gray-800 p-2 rounded text-center">
                    Menu 1
                </div>
            </div>
        </div>
    );
}

export default Sidebar;