import { useState, useRef, useEffect } from 'react';
import { MindMapNode } from '../types';
import { COLORS } from '../constants';

interface NodeComponentProps {
  node: MindMapNode;
  isRoot: boolean;
  hasChildren: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
  onDragStart: (id: string, offsetX: number, offsetY: number) => void;
  onAddChild: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleCollapse: (id: string) => void;
  onChangeColor: (id: string, color: string) => void;
  zoom: number;
}

export default function NodeComponent({
  node,
  isRoot,
  hasChildren,
  isSelected,
  onSelect,
  onTextChange,
  onDragStart,
  onAddChild,
  onDelete,
  onToggleCollapse,
  onChangeColor,
  zoom,
}: NodeComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(node.text);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setEditText(node.text);
  }, [node.text]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    e.stopPropagation();
    e.preventDefault();

    const rect = nodeRef.current?.getBoundingClientRect();
    if (rect) {
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      onDragStart(node.id, offsetX, offsetY);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (editText.trim()) {
      onTextChange(node.id, editText.trim());
    } else {
      setEditText(node.text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setEditText(node.text);
      setIsEditing(false);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node.id);
  };

  return (
    <div
      ref={nodeRef}
      className={`absolute cursor-grab active:cursor-grabbing select-none transition-shadow ${
        isRoot ? 'z-20' : 'z-10'
      }`}
      style={{
        left: node.x,
        top: node.y,
        transform: 'translate(-50%, -50%)',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      onClick={handleClick}
    >
      <div
        className={`
          rounded-xl px-4 py-2 shadow-lg border-2 transition-all
          ${isRoot ? 'text-base font-bold min-w-[140px] text-center' : 'text-sm min-w-[100px] text-center'}
          ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 scale-105' : 'hover:scale-102'}
        `}
        style={{
          backgroundColor: node.color + '20',
          borderColor: node.color,
          color: node.color,
        }}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-none outline-none text-center w-full min-w-[80px]"
            style={{ color: node.color }}
          />
        ) : (
          <span className="whitespace-nowrap">{node.text}</span>
        )}
      </div>

      {/* Action buttons - shown on selection */}
      {isSelected && !isEditing && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1 bg-white rounded-lg shadow-lg p-1 border border-gray-200">
          <button
            onClick={(e) => { e.stopPropagation(); onAddChild(node.id); }}
            className="p-1.5 rounded hover:bg-green-100 text-green-600"
            title="Добавить дочерний узел"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowColorPicker(!showColorPicker); }}
            className="p-1.5 rounded hover:bg-purple-100 text-purple-600"
            title="Изменить цвет"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3" fill="currentColor"></circle>
            </svg>
          </button>
          {hasChildren && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleCollapse(node.id); }}
              className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
              title={node.collapsed ? 'Развернуть' : 'Свернуть'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {node.collapsed ? (
                  <>
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </>
                ) : (
                  <>
                    <polyline points="18 15 12 9 6 15"></polyline>
                  </>
                )}
              </svg>
            </button>
          )}
          {!isRoot && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
              className="p-1.5 rounded hover:bg-red-100 text-red-600"
              title="Удалить узел"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Color picker */}
      {showColorPicker && (
        <div
          className="absolute -bottom-14 left-1/2 -translate-x-1/2 flex gap-1 bg-white rounded-lg shadow-lg p-2 border border-gray-200 z-50"
          onClick={(e) => e.stopPropagation()}
        >
          {COLORS.map(color => (
            <button
              key={color}
              className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 ${
                node.color === color ? 'border-gray-800 scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              onClick={(e) => {
                e.stopPropagation();
                onChangeColor(node.id, color);
                setShowColorPicker(false);
              }}
            />
          ))}
        </div>
      )}

      {/* Collapse indicator */}
      {node.collapsed && hasChildren && (
        <div
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: node.color, color: 'white' }}
        >
          +
        </div>
      )}
    </div>
  );
}
