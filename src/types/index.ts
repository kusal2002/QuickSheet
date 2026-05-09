export interface TextStyles {
  fontSize: number;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  textAlign: "left" | "center" | "right";
}

export interface Element {
  id: string;
  type: "text" | "line";
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  styles: TextStyles;
  rotation?: number; // Added rotation support
  points?: number[];
}

export type Orientation = "portrait" | "landscape";

export interface Page {
  id: string;
  width: number;
  height: number;
  orientation: Orientation;
  elements: Element[];
}

export interface Project {
  pages: Page[];
}