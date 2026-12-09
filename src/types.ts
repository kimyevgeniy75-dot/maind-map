export interface MindMapNode {
  id: string;
  text: string;
  x: number;
  y: number;
  parentId: string | null;
  color: string;
  collapsed: boolean;
}

export interface MindMapData {
  nodes: MindMapNode[];
  rootId: string | null;
}

export interface DragState {
  nodeId: string | null;
  offsetX: number;
  offsetY: number;
}

export interface PanState {
  x: number;
  y: number;
}
