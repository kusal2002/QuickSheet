import React from 'react';
import { useEditorStore } from '../hooks/useEditorStore';
import { 
  Type, 
  PlusSquare, 
  Bold, 
  Italic, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  ZoomIn,
  ZoomOut,
  Save,
  FolderOpen,
  Monitor,
  Smartphone,
  Printer,
  Minus,
  RotateCw
} from 'lucide-react';
import { save, open } from '@tauri-apps/plugin-dialog';
import { writeTextFile, readTextFile } from '@tauri-apps/plugin-fs';

const Toolbar: React.FC = () => {
  const { 
    activePageId, 
    addElement, 
    project, 
    updatePageOrientation, 
    selectedElementId,
    updateElement,
    zoom,
    setZoom,
    setProject
  } = useEditorStore();

  const activePage = project.pages.find(p => p.id === activePageId);
  const selectedElement = activePage?.elements.find(el => el.id === selectedElementId);

  const handleAddText = () => {
    if (activePageId) {
      addElement(activePageId, 'text');
    }
  };

  const handleOrientationToggle = () => {
    if (activePage) {
      const newOrientation = activePage.orientation === 'portrait' ? 'landscape' : 'portrait';
      updatePageOrientation(activePageId, newOrientation);
    }
  };

  const handleToggleStyle = (style: 'fontWeight' | 'fontStyle', value: string) => {
    if (selectedElement) {
      const current = selectedElement.styles[style];
      updateElement(activePageId, selectedElementId!, {
        styles: {
          ...selectedElement.styles,
          [style]: current === value ? 'normal' : value
        }
      });
    }
  };

  const handleAlign = (align: 'left' | 'center' | 'right') => {
    if (selectedElement) {
      updateElement(activePageId, selectedElementId!, {
        styles: { ...selectedElement.styles, textAlign: align }
      });
    }
  };

  const handleRotate = () => {
    if (selectedElement) {
      const currentRotation = selectedElement.rotation || 0;
      updateElement(activePageId, selectedElementId!, {
        rotation: (currentRotation + 90) % 360
      });
    }
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedElement) {
      updateElement(activePageId, selectedElementId!, {
        styles: { ...selectedElement.styles, fontSize: parseInt(e.target.value) || 12 }
      });
    }
  };

  const handleSave = async () => {
    try {
      const path = await save({
        filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (path) {
        await writeTextFile(path, JSON.stringify(project, null, 2));
      }
    } catch (err) {
      console.error('Failed to save file:', err);
    }
  };

  const handleLoad = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (selected && !Array.isArray(selected)) {
        const content = await readTextFile(selected);
        const loadedProject = JSON.parse(content);
        setProject(loadedProject);
      }
    } catch (err) {
      console.error('Failed to load file:', err);
    }
  };

  const handlePrint = () => {
    // Force a small delay to ensure any open UI or focus is cleared
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="h-14 bg-white border-b flex items-center px-4 gap-4 z-10 shadow-sm no-print">
      <div className="flex items-center gap-2 border-r pr-4">
        <button onClick={handleSave} className="p-2 hover:bg-gray-100 rounded" title="Save Project">
          <Save size={20} />
        </button>
        <button onClick={handleLoad} className="p-2 hover:bg-gray-100 rounded" title="Open Project">
          <FolderOpen size={20} />
        </button>
        <button onClick={handlePrint} className="p-2 hover:bg-gray-100 rounded" title="Export as PDF / Print">
          <Printer size={20} />
        </button>
      </div>

      <div className="flex items-center gap-2 border-r pr-4">
        <button onClick={handleAddText} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition" title="Add Textbox">
          <Type size={18} />
          <span className="text-sm font-medium">Add Text</span>
        </button>
        <button 
          onClick={() => activePageId && addElement(activePageId, 'line')} 
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition" 
          title="Add Divider Line"
        >
          <Minus size={18} />
          <span className="text-sm font-medium">Add Line</span>
        </button>
        <button onClick={() => useEditorStore.getState().addPage()} className="flex items-center gap-2 px-3 py-1.5 bg-gray-600 text-white rounded hover:bg-gray-700 transition" title="Add Page">
          <PlusSquare size={18} />
          <span className="text-sm font-medium">Add Page</span>
        </button>
      </div>

      {selectedElement && (
        <div className="flex items-center gap-2 border-r pr-4">
          <input 
            type="number" 
            className="w-16 px-2 py-1 border rounded text-sm" 
            value={selectedElement.styles.fontSize}
            onChange={handleFontSizeChange}
            min="1"
          />
          <button 
            onClick={() => handleToggleStyle('fontWeight', 'bold')}
            className={`p-2 rounded ${selectedElement.styles.fontWeight === 'bold' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
          >
            <Bold size={18} />
          </button>
          <button 
            onClick={() => handleToggleStyle('fontStyle', 'italic')}
            className={`p-2 rounded ${selectedElement.styles.fontStyle === 'italic' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
          >
            <Italic size={18} />
          </button>
          <div className="flex border rounded overflow-hidden">
            <button onClick={() => handleAlign('left')} className={`p-1.5 ${selectedElement.styles.textAlign === 'left' ? 'bg-gray-200' : 'hover:bg-gray-50'}`}><AlignLeft size={16} /></button>
            <button onClick={() => handleAlign('center')} className={`p-1.5 border-x ${selectedElement.styles.textAlign === 'center' ? 'bg-gray-200' : 'hover:bg-gray-50'}`}><AlignCenter size={16} /></button>
            <button onClick={() => handleAlign('right')} className={`p-1.5 ${selectedElement.styles.textAlign === 'right' ? 'bg-gray-200' : 'hover:bg-gray-50'}`}><AlignRight size={16} /></button>
          </div>
          <button 
            onClick={handleRotate}
            className="p-2 hover:bg-gray-100 rounded"
            title="Rotate 90°"
          >
            <RotateCw size={18} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 border-r pr-4 text-sm font-medium">
        <button onClick={handleOrientationToggle} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-gray-100 rounded">
          {activePage?.orientation === 'portrait' ? <Monitor size={16} /> : <Smartphone size={16} />}
          {activePage?.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
        </button>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button onClick={() => setZoom(Math.max(0.1, zoom - 0.1))} className="p-1.5 hover:bg-gray-100 rounded"><ZoomOut size={18} /></button>
        <span className="text-sm w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(Math.min(3, zoom + 0.1))} className="p-1.5 hover:bg-gray-100 rounded"><ZoomIn size={18} /></button>
      </div>
    </div>
  );
};

export default Toolbar;
