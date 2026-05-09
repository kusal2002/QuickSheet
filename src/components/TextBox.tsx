import React, { useState, useEffect, useRef } from 'react';
import { Rnd } from 'react-rnd';
import { Element } from '../types';
import { useEditorStore } from '../hooks/useEditorStore';

interface TextBoxProps {
  element: Element;
  pageId: string;
  isSelected: boolean;
  zoom: number;
}

const TextBox: React.FC<TextBoxProps> = ({ element, pageId, isSelected, zoom }) => {
  const { updateElement, selectElement, deleteElement } = useEditorStore();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(element.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(element.content);
  }, [element.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleDragStop = (_e: any, d: any) => {
    updateElement(pageId, element.id, { x: d.x / zoom, y: d.y / zoom });
  };

  const handleResizeStop = (_e: any, _direction: any, ref: any, _delta: any, position: any) => {
    updateElement(pageId, element.id, {
      width: parseInt(ref.style.width) / zoom,
      height: parseInt(ref.style.height) / zoom,
      x: position.x / zoom,
      y: position.y / zoom,
    });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    selectElement(element.id);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateElement(pageId, element.id, { content });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!isEditing && isSelected) {
        deleteElement(pageId, element.id);
      }
    }
    if (e.key === 'Enter' && e.ctrlKey) {
      handleBlur();
    }
  };

  return (
    <Rnd
      size={{ width: element.width * zoom, height: element.height * zoom }}
      position={{ x: element.x * zoom, y: element.y * zoom }}
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      scale={zoom}
      bounds="parent"
      enableUserSelectHack={false}
      dragHandleClassName={isEditing ? 'no-drag' : undefined}
      onClick={(e) => {
        e.stopPropagation();
        selectElement(element.id);
      }}
      style={{
        transform: `rotate(${element.rotation || 0}deg)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      className={`
        border ${isSelected ? 'border-blue-500 shadow-md ring-1 ring-blue-500/20 z-50' : element.type === 'line' ? 'border-transparent' : 'border-dashed border-gray-300 hover:border-blue-300'}
        bg-transparent group transition-shadow
      `}
      onKeyDown={onKeyDown}
      tabIndex={0}
      enableResizing={true}
      resizeHandleStyles={{
        left: { cursor: 'ew-resize' },
        right: { cursor: 'ew-resize' },
        top: { cursor: 'ns-resize' },
        bottom: { cursor: 'ns-resize' },
        topLeft: { cursor: 'nwse-resize' },
        topRight: { cursor: 'nesw-resize' },
        bottomLeft: { cursor: 'nesw-resize' },
        bottomRight: { cursor: 'nwse-resize' },
      }}
    >
      <div className="w-full h-full relative overflow-visible flex items-center justify-center">
        {element.type === 'line' ? (
          <div className="w-full h-[2px] bg-black" style={{ minHeight: '2px' }} />
        ) : isEditing ? (
          <textarea
            ref={textareaRef}
            className="no-drag w-full h-full bg-white border-0 outline-none resize-none p-0 overflow-hidden"
            style={{
              fontSize: `${element.styles.fontSize * zoom}px`,
              fontWeight: element.styles.fontWeight,
              fontStyle: element.styles.fontStyle,
              textAlign: element.styles.textAlign,
            }}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleBlur}
          />
        ) : (
          <div
            className="w-full h-full break-all whitespace-pre-wrap cursor-move px-2 py-1"
            onDoubleClick={handleDoubleClick}
            style={{
              fontSize: `${element.styles.fontSize * zoom}px`,
              fontWeight: element.styles.fontWeight,
              fontStyle: element.styles.fontStyle,
              textAlign: element.styles.textAlign,
            }}
          >
            {element.content}
          </div>
        )}
        
        {isSelected && !isEditing && (
          <div className="absolute -top-2 -right-2 bg-blue-500 text-white p-1 rounded-full cursor-pointer hover:bg-red-500 shadow-sm z-50 no-print"
               onClick={(e) => { e.stopPropagation(); deleteElement(pageId, element.id); }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
          </div>
        )}
      </div>
    </Rnd>
  );
};

export default TextBox;
