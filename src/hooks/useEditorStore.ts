import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Project, Page, Element, Orientation, TextStyles } from '../types';

interface EditorState {
  project: Project;
  activePageId: string;
  selectedElementId: string | null;
  zoom: number;

  // Actions
  addPage: () => void;
  removePage: (id: string) => void;
  setActivePage: (id: string) => void;
  updatePageOrientation: (pageId: string, orientation: Orientation) => void;
  
  addElement: (pageId: string, type: 'text' | 'line') => void;
  updateElement: (pageId: string, elementId: string, updates: Partial<Element>) => void;
  deleteElement: (pageId: string, elementId: string) => void;
  selectElement: (id: string | null) => void;
  
  setZoom: (zoom: number) => void;
  setProject: (project: Project) => void;
}

const A4_WIDTH = 794; // 210mm at 96 DPI
const A4_HEIGHT = 1123; // 297mm at 96 DPI

const createDefaultPage = (): Page => ({
  id: uuidv4(),
  width: A4_WIDTH,
  height: A4_HEIGHT,
  orientation: 'portrait',
  elements: [],
});

export const useEditorStore = create<EditorState>((set) => ({
  project: {
    pages: [createDefaultPage()],
  },
  activePageId: '', // Will be set in the initial state
  selectedElementId: null,
  zoom: 1,

  addPage: () => set((state) => {
    const newPage = createDefaultPage();
    return {
      project: {
        ...state.project,
        pages: [...state.project.pages, newPage],
      },
      activePageId: newPage.id,
    };
  }),

  removePage: (id) => set((state) => {
    const pages = state.project.pages.filter((p) => p.id !== id);
    if (pages.length === 0) return state;
    return {
      project: { ...state.project, pages },
      activePageId: state.activePageId === id ? pages[0].id : state.activePageId,
    };
  }),

  setActivePage: (id) => set({ activePageId: id, selectedElementId: null }),

  updatePageOrientation: (pageId, orientation) => set((state) => ({
    project: {
      ...state.project,
      pages: state.project.pages.map((p) => {
        if (p.id !== pageId) return p;
        const isLandscape = orientation === 'landscape';
        return {
          ...p,
          orientation,
          width: isLandscape ? A4_HEIGHT : A4_WIDTH,
          height: isLandscape ? A4_WIDTH : A4_HEIGHT,
        };
      }),
    },
  })),

  addElement: (pageId, type) => set((state) => {
    const newElement: Element = {
      id: uuidv4(),
      type,
      x: 50,
      y: 50,
      width: type === 'text' ? 200 : 100,
      height: type === 'text' ? 100 : 2,
      content: type === 'text' ? 'Double click to edit' : '',
      rotation: 0,
      styles: {
        fontSize: 16,
        fontWeight: 'normal',
        fontStyle: 'normal',
        textAlign: 'left',
      },
    };

    return {
      project: {
        ...state.project,
        pages: state.project.pages.map((p) => 
          p.id === pageId ? { ...p, elements: [...p.elements, newElement] } : p
        ),
      },
      selectedElementId: newElement.id,
    };
  }),

  updateElement: (pageId, elementId, updates) => set((state) => ({
    project: {
      ...state.project,
      pages: state.project.pages.map((p) => 
        p.id === pageId 
          ? { 
              ...p, 
              elements: p.elements.map((el) => el.id === elementId ? { ...el, ...updates } : el) 
            } 
          : p
      ),
    },
  })),

  deleteElement: (pageId, elementId) => set((state) => ({
    project: {
      ...state.project,
      pages: state.project.pages.map((p) => 
        p.id === pageId 
          ? { ...p, elements: p.elements.filter((el) => el.id !== elementId) } 
          : p
      ),
    },
    selectedElementId: state.selectedElementId === elementId ? null : state.selectedElementId,
  })),

  selectElement: (id) => set({ selectedElementId: id }),

  setZoom: (zoom) => set({ zoom }),
  
  setProject: (project) => set({ 
    project, 
    activePageId: project.pages[0]?.id || '',
    selectedElementId: null 
  }),
}));

// Initialize activePageId
useEditorStore.setState((state) => ({
  activePageId: state.project.pages[0].id
}));
