import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { MindMapNode, MindMapData } from '../types';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6'
];

const STORAGE_KEY = 'mindmap-data';

function getRandomColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function createDefaultMap(): MindMapData {
  const rootId = uuidv4();
  const root: MindMapNode = {
    id: rootId,
    text: 'Центральная идея',
    x: 0,
    y: 0,
    parentId: null,
    color: '#6366f1',
    collapsed: false,
  };

  const child1: MindMapNode = {
    id: uuidv4(),
    text: 'Ветка 1',
    x: -250,
    y: -120,
    parentId: rootId,
    color: '#ec4899',
    collapsed: false,
  };

  const child2: MindMapNode = {
    id: uuidv4(),
    text: 'Ветка 2',
    x: 250,
    y: -120,
    parentId: rootId,
    color: '#22c55e',
    collapsed: false,
  };

  const child3: MindMapNode = {
    id: uuidv4(),
    text: 'Ветка 3',
    x: -250,
    y: 120,
    parentId: rootId,
    color: '#f97316',
    collapsed: false,
  };

  const child4: MindMapNode = {
    id: uuidv4(),
    text: 'Ветка 4',
    x: 250,
    y: 120,
    parentId: rootId,
    color: '#06b6d4',
    collapsed: false,
  };

  return {
    nodes: [root, child1, child2, child3, child4],
    rootId,
  };
}

export function useMindMap() {
  const [data, setData] = useState<MindMapData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load mind map from localStorage', e);
    }
    return createDefaultMap();
  });

  const saveToStorage = useCallback((newData: MindMapData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (e) {
      console.error('Failed to save mind map', e);
    }
  }, []);

  const updateData = useCallback((newData: MindMapData) => {
    setData(newData);
    saveToStorage(newData);
  }, [saveToStorage]);

  const addNode = useCallback((parentId: string) => {
    setData(prev => {
      const parent = prev.nodes.find(n => n.id === parentId);
      if (!parent) return prev;

      const siblings = prev.nodes.filter(n => n.parentId === parentId);
      const angle = siblings.length * 0.8 - (siblings.length - 1) * 0.4;
      const distance = 200;

      let newX: number, newY: number;
      if (parent.parentId === null) {
        // Root node - distribute children around
        const childCount = siblings.length;
        const baseAngle = -Math.PI / 2;
        const spreadAngle = Math.PI * 2;
        const nodeAngle = baseAngle + (spreadAngle / Math.max(childCount + 1, 2)) * (childCount + 0.5);
        newX = parent.x + Math.cos(nodeAngle) * distance;
        newY = parent.y + Math.sin(nodeAngle) * distance;
      } else {
        // Non-root - extend outward
        const grandparent = prev.nodes.find(n => n.id === parent.parentId);
        const dirX = grandparent ? parent.x - grandparent.x : 1;
        const dirY = grandparent ? parent.y - grandparent.y : 0;
        const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
        const offset = (siblings.length - Math.floor(siblings.length / 2)) * 80;
        newX = parent.x + (dirX / len) * distance + (dirY / len) * offset;
        newY = parent.y + (dirY / len) * distance - (dirX / len) * offset;
      }

      const newNode: MindMapNode = {
        id: uuidv4(),
        text: 'Новая идея',
        x: newX,
        y: newY,
        parentId,
        color: getRandomColor(),
        collapsed: false,
      };

      const newData = { ...prev, nodes: [...prev.nodes, newNode] };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const updateNodeText = useCallback((nodeId: string, text: string) => {
    setData(prev => {
      const newData = {
        ...prev,
        nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, text } : n),
      };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const updateNodePosition = useCallback((nodeId: string, x: number, y: number) => {
    setData(prev => {
      const newData = {
        ...prev,
        nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, x, y } : n),
      };
      return newData;
    });
  }, []);

  const commitNodePosition = useCallback(() => {
    setData(prev => {
      saveToStorage(prev);
      return prev;
    });
  }, [saveToStorage]);

  const deleteNode = useCallback((nodeId: string) => {
    setData(prev => {
      if (nodeId === prev.rootId) return prev; // Can't delete root

      const idsToDelete = new Set<string>();
      const collectChildren = (id: string) => {
        idsToDelete.add(id);
        prev.nodes.filter(n => n.parentId === id).forEach(child => collectChildren(child.id));
      };
      collectChildren(nodeId);

      const newData = {
        ...prev,
        nodes: prev.nodes.filter(n => !idsToDelete.has(n.id)),
      };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const toggleCollapse = useCallback((nodeId: string) => {
    setData(prev => {
      const newData = {
        ...prev,
        nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, collapsed: !n.collapsed } : n),
      };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const changeNodeColor = useCallback((nodeId: string, color: string) => {
    setData(prev => {
      const newData = {
        ...prev,
        nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, color } : n),
      };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const resetMap = useCallback(() => {
    const newData = createDefaultMap();
    updateData(newData);
  }, [updateData]);

  const importMap = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as MindMapData;
      if (parsed.nodes && Array.isArray(parsed.nodes)) {
        updateData(parsed);
        return true;
      }
    } catch (e) {
      console.error('Failed to import map', e);
    }
    return false;
  }, [updateData]);

  const exportMap = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const getVisibleNodes = useCallback(() => {
    const collapsedParents = new Set(
      data.nodes.filter(n => n.collapsed).map(n => n.id)
    );

    const hiddenNodes = new Set<string>();
    const hideChildren = (parentId: string) => {
      data.nodes.filter(n => n.parentId === parentId).forEach(child => {
        hiddenNodes.add(child.id);
        hideChildren(child.id);
      });
    };

    collapsedParents.forEach(id => hideChildren(id));

    return data.nodes.filter(n => !hiddenNodes.has(n.id));
  }, [data]);

  const getChildren = useCallback((nodeId: string) => {
    return data.nodes.filter(n => n.parentId === nodeId);
  }, [data]);

  return {
    data,
    addNode,
    updateNodeText,
    updateNodePosition,
    commitNodePosition,
    deleteNode,
    toggleCollapse,
    changeNodeColor,
    resetMap,
    importMap,
    exportMap,
    getVisibleNodes,
    getChildren,
  };
}
