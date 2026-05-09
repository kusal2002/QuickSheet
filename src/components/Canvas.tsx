import React from "react";
import { useEditorStore } from "../hooks/useEditorStore";
import TextBox from "./TextBox";

const Canvas: React.FC = () => {
  const { project, activePageId, zoom, selectElement, selectedElementId, setActivePage } = useEditorStore();
  const activePage = project.pages.find(p => p.id === activePageId);

  if (!activePage) return null;

  return (
    <div 
      className="w-full h-full overflow-auto bg-gray-200 flex flex-col items-center p-12 scrollbar-thin scrollbar-thumb-gray-400 no-print"
      onClick={() => selectElement(null)}
    >
      {/* Ruler Headers */}
      <div className="fixed top-14 left-64 right-0 h-6 bg-white border-b z-40 flex no-print shadow-sm overflow-hidden">
        <div className="w-10 h-full border-r bg-gray-100 shrink-0 flex items-center justify-center text-[10px] font-bold text-gray-400">mm</div>
        <div className="flex-1 relative">
           <div className="absolute h-full" style={{ left: `calc(50% - ${(activePage.width * zoom) / 2}px)`, width: activePage.width * zoom }}>
             {Array.from({ length: Math.ceil(activePage.width / 10) + 1 }).map((_, i) => (
               <div key={i} className="absolute h-full border-l border-gray-300" style={{ left: i * 10 * zoom }}>
                 {i % 5 === 0 && <span className="absolute left-1 top-0 text-[8px] text-gray-500 whitespace-nowrap">{i * 10}</span>}
               </div>
             ))}
           </div>
        </div>
      </div>
      <div className="fixed top-14 left-64 w-6 bottom-0 bg-white border-r z-40 no-print shadow-sm overflow-hidden">
        <div className="h-6 w-full border-b bg-gray-100"></div>
        <div className="relative h-full">
           <div className="absolute w-full" style={{ top: `32px`, height: activePage.height * zoom }}>
             {Array.from({ length: Math.ceil(activePage.height / 10) + 1 }).map((_, i) => (
               <div key={i} className="absolute w-full border-t border-gray-300" style={{ top: i * 10 * zoom }}>
                 {i % 5 === 0 && <span className="absolute top-1 left-0 text-[8px] text-gray-500 origin-left -rotate-90 translate-x-1">{i * 10}</span>}
               </div>
             ))}
           </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center">
        {project.pages.map((page, index) => (
          <div 
            key={page.id}
            id={`page-${page.id}`}
            className={`
              bg-white shadow-2xl relative mb-12 transition-all duration-300 ease-in-out border border-gray-100 print:mb-0 print:shadow-none print:border-none print-page
              ${activePageId === page.id ? "ring-4 ring-blue-400 ring-opacity-50 scale-[1.005]" : "opacity-60 hover:opacity-100"}
            `}
            style={{
              width: page.width * zoom,
              height: page.height * zoom,
              minWidth: page.width * zoom,
              minHeight: page.height * zoom,
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (activePageId !== page.id) setActivePage(page.id);
            }}
          >
            {/* Guide Lines Extension */}
            {activePageId === page.id && (
               <>
                 <div className="absolute top-0 bottom-0 left-1/2 border-l border-red-200 border-dashed pointer-events-none z-10 opacity-50" />
                 <div className="absolute left-0 right-0 top-1/2 border-t border-red-200 border-dashed pointer-events-none z-10 opacity-50" />
               </>
            )}

            {/* Page Grid */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0.03] no-print"
              style={{
                backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`
              }}
            />

            <div className="absolute -left-10 top-0 text-gray-400 font-bold text-xl no-print">
              {index + 1}
            </div>

            {page.elements.map(element => (
              <TextBox 
                key={element.id}
                element={element}
                pageId={page.id}
                isSelected={selectedElementId === element.id}
                zoom={zoom}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Print Overlay - Fixed Blank Page Issue */}
      <div className="hidden print:block fixed inset-0 bg-white z-[9999]">
        {project.pages.map((page) => (
          <div 
            key={`print-${page.id}`}
            className="print-page bg-white relative overflow-hidden"
            style={{
              width: `${page.width}px`,
              height: `${page.height}px`,
              pageBreakAfter: "always"
            }}
          >
            {page.elements.map(element => (
              <div
                key={`print-el-${element.id}`}
                className="absolute"
                style={{
                  left: `${element.x}px`,
                  top: `${element.y}px`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  display: "flex",
                  alignItems: element.type === "line" ? "center" : "stretch",
                  justifyContent: "center",
                  transform: `rotate(${element.rotation || 0}deg)`
                }}
              >
                {element.type === "line" ? (
                  <div className="w-full h-[2px] bg-black" />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      fontSize: `${element.styles.fontSize}px`,
                      fontWeight: element.styles.fontWeight,
                      fontStyle: element.styles.fontStyle,
                      textAlign: element.styles.textAlign,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-all",
                      padding: "8px"
                    }}
                  >
                    {element.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Canvas;