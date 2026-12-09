import { useState, useRef, useCallback, useEffect } from 'react';
import { useMindMap } from '../hooks/useMindMap';
import NodeComponent from './NodeComponent';
import Connections from './Connections';
import Toolbar from './Toolbar';

export default function MindMap() {
  const {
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
  } = useMindMap();

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [dragNodeId, setDragNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panStartOffset, setPanStartOffset] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const visibleNodes = getVisibleNodes();

  // Center the view on mount
  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPan({ x: rect.width / 2, y: rect.height / 2 });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId && selectedNodeId !== data.rootId) {
          deleteNode(selectedNodeId);
          setSelectedNodeId(null);
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        if (selectedNodeId) {
          addNode(selectedNodeId);
        }
      } else if (e.key === 'Escape') {
        setSelectedNodeId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, data.rootId, deleteNode, addNode]);

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(Math.max(zoom * delta, 0.2), 3);

    // Zoom towards mouse position
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const newPan = {
        x: mouseX - (mouseX - pan.x) * (newZoom / zoom),
        y: mouseY - (mouseY - pan.y) * (newZoom / zoom),
      };
      setPan(newPan);
    }

    setZoom(newZoom);
  }, [zoom, pan]);

  // Node drag handlers
  const handleNodeDragStart = useCallback((nodeId: string, offsetX: number, offsetY: number) => {
    setIsDraggingNode(true);
    setDragNodeId(nodeId);
    setDragOffset({ x: offsetX, y: offsetY });
    setSelectedNodeId(nodeId);
  }, []);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current || e.target === containerRef.current) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setPanStartOffset({ x: pan.x, y: pan.y });
      setSelectedNodeId(null);
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingNode && dragNodeId) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const x = (e.clientX - rect.left - pan.x) / zoom;
        const y = (e.clientY - rect.top - pan.y) / zoom;
        updateNodePosition(dragNodeId, x, y);
      }
    } else if (isPanning) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      setPan({
        x: panStartOffset.x + dx,
        y: panStartOffset.y + dy,
      });
    }
  }, [isDraggingNode, dragNodeId, isPanning, pan, panStart, panStartOffset, zoom, updateNodePosition]);

  const handleMouseUp = useCallback(() => {
    if (isDraggingNode) {
      commitNodePosition();
    }
    setIsDraggingNode(false);
    setDragNodeId(null);
    setIsPanning(false);
  }, [isDraggingNode, commitNodePosition]);

  // Toolbar actions
  const handleZoomIn = () => setZoom(z => Math.min(z * 1.2, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z * 0.8, 0.2));
  const handleZoomReset = () => {
    setZoom(1);
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPan({ x: rect.width / 2, y: rect.height / 2 });
    }
  };

  const handleFitView = () => {
    if (!containerRef.current || visibleNodes.length === 0) return;

    const rect = containerRef.current.getBoundingClientRect();
    const padding = 100;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    visibleNodes.forEach(node => {
      minX = Math.min(minX, node.x - 80);
      maxX = Math.max(maxX, node.x + 80);
      minY = Math.min(minY, node.y - 30);
      maxY = Math.max(maxY, node.y + 30);
    });

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    const scaleX = (rect.width - padding * 2) / contentWidth;
    const scaleY = (rect.height - padding * 2) / contentHeight;
    const newZoom = Math.min(scaleX, scaleY, 2);

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(newZoom);
    setPan({
      x: rect.width / 2 - centerX * newZoom,
      y: rect.height / 2 - centerY * newZoom,
    });
  };

  const handleExportPNG = async () => {
    const svgData = await generatePNGData();
    if (svgData) {
      const link = document.createElement('a');
      link.download = 'mindmap.png';
      link.href = svgData;
      link.click();
    }
  };

  const generatePNGData = (): Promise<string | null> => {
    if (!containerRef.current) return Promise.resolve(null);

    // Calculate bounds
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    visibleNodes.forEach(node => {
      minX = Math.min(minX, node.x - 100);
      maxX = Math.max(maxX, node.x + 100);
      minY = Math.min(minY, node.y - 50);
      maxY = Math.max(maxY, node.y + 50);
    });

    const width = maxX - minX + 100;
    const height = maxY - minY + 100;
    const offsetX = -minX + 50;
    const offsetY = -minY + 50;

    // Build SVG
    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`;
    svgContent += `<rect width="${width}" height="${height}" fill="white"/>`;

    // Draw connections
    const nodeMap = new Map(visibleNodes.map(n => [n.id, n]));
    visibleNodes.filter(n => n.parentId).forEach(node => {
      const parent = nodeMap.get(node.parentId!);
      if (!parent) return;
      const fromX = parent.x + offsetX;
      const fromY = parent.y + offsetY;
      const toX = node.x + offsetX;
      const toY = node.y + offsetY;
      const dx = toX - fromX;
      const cx1 = fromX + dx * 0.4;
      const cx2 = toX - dx * 0.4;
      svgContent += `<path d="M ${fromX} ${fromY} C ${cx1} ${fromY}, ${cx2} ${toY}, ${toX} ${toY}" fill="none" stroke="${node.color}" stroke-width="2.5" opacity="0.6"/>`;
    });

    // Draw nodes
    visibleNodes.forEach(node => {
      const x = node.x + offsetX;
      const y = node.y + offsetY;
      const isRoot = node.id === data.rootId;
      const w = isRoot ? 160 : 120;
      const h = 36;
      svgContent += `<rect x="${x - w/2}" y="${y - h/2}" width="${w}" height="${h}" rx="12" fill="${node.color}20" stroke="${node.color}" stroke-width="2"/>`;
      svgContent += `<text x="${x}" y="${y + 5}" text-anchor="middle" fill="${node.color}" font-size="${isRoot ? 14 : 12}" font-weight="${isRoot ? 'bold' : 'normal'}" font-family="system-ui, sans-serif">${escapeXml(node.text)}</text>`;
    });

    svgContent += '</svg>';

    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.resolve(null);

    const img = new Image();
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    return new Promise<string | null>((resolve) => {
      img.onload = () => {
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  };

  const handleExportJSON = () => {
    const json = exportMap();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'mindmap.json';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const success = importMap(text);
        if (!success) {
          alert('Ошибка: неверный формат файла');
        } else {
          handleFitView();
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-screen overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50 relative"
      onWheel={handleWheel}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: isPanning ? 'grabbing' : 'default' }}
    >
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle, #cbd5e1 1px, transparent 1px)`,
          backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          backgroundPosition: `${pan.x % (20 * zoom)}px ${pan.y % (20 * zoom)}px`,
        }}
      />

      {/* Canvas with transform */}
      <div
        ref={canvasRef}
        className="absolute inset-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        {/* Connections */}
        <Connections nodes={visibleNodes} zoom={zoom} />

        {/* Nodes */}
        {visibleNodes.map(node => (
          <NodeComponent
            key={node.id}
            node={node}
            isRoot={node.id === data.rootId}
            hasChildren={getChildren(node.id).length > 0}
            isSelected={selectedNodeId === node.id}
            onSelect={setSelectedNodeId}
            onTextChange={updateNodeText}
            onDragStart={handleNodeDragStart}
            onAddChild={addNode}
            onDelete={deleteNode}
            onToggleCollapse={toggleCollapse}
            onChangeColor={changeNodeColor}
            zoom={zoom}
          />
        ))}
      </div>

      {/* Toolbar */}
      <Toolbar
        onReset={resetMap}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onExportPNG={handleExportPNG}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        onFitView={handleFitView}
      />

      {/* Help panel */}
      <div className="absolute bottom-4 right-4 z-50 bg-white/90 backdrop-blur rounded-xl shadow-lg border border-gray-200 p-3 text-xs text-gray-600 max-w-[240px]">
        <h3 className="font-bold text-gray-700 mb-1">⌨️ Горячие клавиши</h3>
        <ul className="space-y-0.5">
          <li><kbd className="bg-gray-100 px-1 rounded">Tab</kbd> — добавить узел</li>
          <li><kbd className="bg-gray-100 px-1 rounded">Del</kbd> — удалить узел</li>
          <li><kbd className="bg-gray-100 px-1 rounded">Esc</kbd> — снять выделение</li>
          <li><kbd className="bg-gray-100 px-1 rounded">Двойной клик</kbd> — редактировать</li>
          <li><kbd className="bg-gray-100 px-1 rounded">Колёсико</kbd> — масштаб</li>
          <li>Перетаскивание фона — панорама</li>
        </ul>
      </div>
    </div>
  );
}

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
