import React, { useState, useRef, useEffect } from 'react';
import { useTemplateStore } from '../store/template-store';
import { TemplateSchema, TemplateElement } from '../types';
import './TemplateDesigner.css';

interface DraggingElement {
  id: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isResizing: boolean;
  resizeOrigin?: 'se' | 'sw' | 'ne' | 'nw';
}

export const TemplateDesigner: React.FC = () => {
  const [template, setTemplate] = useTemplateStore((state) => [state.template, state.setTemplate]);
  const [selectedId, setSelectedId] = useTemplateStore((state) => [
    state.selectedElementId,
    state.setSelectedElementId,
  ]);

  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<DraggingElement | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);

  // All handler functions must be defined before any early returns
  const pageSize = template?.pageSize || { name: 'letter' as const, width: 816, height: 1056 };
  const margins = template?.margins || { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 };
  const marginLeft = margins.left * 96; // 96 DPI
  const marginTop = margins.top * 96;

  const handleCanvasClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.element')) return;
    setSelectedId(null);
  };

  const handleElementMouseDown = (e: React.MouseEvent, elementId: string) => {
    if (!template) return;
    const element = template.elements.find((el) => el.id === elementId);
    if (!element) return;

    const target = e.target as HTMLElement;
    const isResizeHandle = target.classList.contains('resize-handle');

    setSelectedId(elementId);

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;

    setDragging({
      id: elementId,
      startX: element.position.x,
      startY: element.position.y,
      currentX: startX,
      currentY: startY,
      isResizing: isResizeHandle,
    });

    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragging || !canvasRef.current || !template) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    const dx = currentX - dragging.currentX;
    const dy = currentY - dragging.currentY;

    const updatedElements = template.elements.map((el) => {
      if (el.id !== dragging.id) return el;

      if (dragging.isResizing) {
        return {
          ...el,
          position: {
            ...el.position,
            width: Math.max(50, el.position.width + dx),
            height: Math.max(30, el.position.height + dy),
          },
        };
      } else {
        return {
          ...el,
          position: {
            ...el.position,
            x: Math.max(marginLeft, Math.min(el.position.x + dx, pageSize.width - el.position.width)),
            y: Math.max(marginTop, Math.min(el.position.y + dy, pageSize.height - el.position.height)),
          },
        };
      }
    });

    setTemplate({ ...template, elements: updatedElements });
    setDragging({ ...dragging, currentX, currentY });
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, template]);

  const handleAddElement = (type: string) => {
    if (!template) return;
    const newElement: TemplateElement = {
      id: `element_${Date.now()}`,
      type: type as any,
      label: `New ${type}`,
      field: 'description',
      position: { x: marginLeft + 50, y: marginTop + 50, width: 200, height: 100 },
      ...(type === 'text' && {
        style: { fontSize: 12 },
        overflow: 'truncate' as const,
      }),
    } as TemplateElement;

    setTemplate({
      ...template,
      elements: [...template.elements, newElement],
    });
    setShowAddMenu(false);
  };

  const handleDeleteElement = (elementId: string) => {
    if (!template) return;
    setTemplate({
      ...template,
      elements: template.elements.filter((el) => el.id !== elementId),
    });
    setSelectedId(null);
  };

  if (!template) {
    return <div className="designer-placeholder">No template loaded</div>;
  }

  return (
    <div className="template-designer">
      <div className="toolbar">
        <button onClick={() => setShowAddMenu(!showAddMenu)} className="btn btn-primary">
          + Add Element
        </button>
        {showAddMenu && (
          <div className="add-menu">
            <button onClick={() => handleAddElement('text')}>Text Field</button>
            <button onClick={() => handleAddElement('image')}>Image</button>
            <button onClick={() => handleAddElement('image-grid')}>Image Grid</button>
          </div>
        )}

        {selectedId && (
          <button onClick={() => handleDeleteElement(selectedId)} className="btn btn-danger">
            Delete Element
          </button>
        )}
      </div>

      <div className="canvas-container">
        <div
          ref={canvasRef}
          className="canvas"
          onClick={handleCanvasClick}
          style={{
            width: `${pageSize.width}px`,
            height: `${pageSize.height}px`,
          }}
        >
          {template.elements.map((element) => (
            <div
              key={element.id}
              className={`element ${selectedId === element.id ? 'selected' : ''}`}
              style={{
                position: 'absolute',
                left: `${element.position.x}px`,
                top: `${element.position.y}px`,
                width: `${element.position.width}px`,
                height: `${element.position.height}px`,
                border: selectedId === element.id ? '2px solid #007bff' : '1px solid #ccc',
                padding: '4px',
                backgroundColor: 'rgba(255,255,255,0.8)',
                cursor: 'move',
              }}
              onMouseDown={(e) => handleElementMouseDown(e, element.id)}
            >
              <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px' }}>
                {element.label}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: '#666',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                [{element.field}]
              </div>

              {selectedId === element.id && (
                <div
                  className="resize-handle"
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    width: '12px',
                    height: '12px',
                    backgroundColor: '#007bff',
                    cursor: 'se-resize',
                  }}
                  onMouseDown={(e) => handleElementMouseDown(e, element.id)}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
