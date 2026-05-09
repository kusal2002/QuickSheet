import React from 'react';
import { useEditorStore } from '../hooks/useEditorStore';
import { FileText, Trash2, PlusCircle } from 'lucide-react';

const Sidebar: React.FC = () => {
  const { project, activePageId, setActivePage, removePage, addPage } = useEditorStore();

  return (
    <aside className="w-64 bg-white border-r flex flex-col h-full overflow-hidden shadow-sm no-print">
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <h2 className="font-bold text-gray-700 flex items-center gap-2">
          <FileText size={18} />
          Pages
        </h2>
        <button 
          onClick={addPage}
          className="p-1 hover:bg-gray-200 rounded-full text-blue-600 transition"
          title="Add New Page"
        >
          <PlusCircle size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {project.pages.map((page, index) => (
          <div
            key={page.id}
            onClick={() => setActivePage(page.id)}
            className={`
              group flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-all
              ${activePageId === page.id 
                ? 'bg-blue-50 border-blue-200 shadow-sm' 
                : 'hover:bg-gray-50 border-transparent hover:border-gray-200'}
            `}
          >
            <div className={`
              w-10 h-10 flex items-center justify-center rounded border text-xs font-bold
              ${activePageId === page.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}
            `}>
              {index + 1}
            </div>
            
            <div className="flex-1 overflow-hidden">
              <p className={`text-sm font-medium truncate ${activePageId === page.id ? 'text-blue-700' : 'text-gray-600'}`}>
                Page {index + 1}
              </p>
              <p className="text-[10px] text-gray-400 uppercase tracking-tight">
                {page.orientation} • {page.width}x{page.height}
              </p>
            </div>

            {project.pages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removePage(page.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-600 rounded transition"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t bg-gray-50 text-[10px] text-gray-400 text-center">
        Note Layout Designer v1.0
      </div>
    </aside>
  );
};

export default Sidebar;
