import { useEffect, useRef, useState } from 'react';
import { MindMapNode } from '@/lib/markdownParser';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RefreshCw, Download } from 'lucide-react';

interface MindmapCanvasProps {
  tree: MindMapNode | null;
  settings: {
    layoutType: 'radial' | 'horizontal' | 'vertical' | 'tree';
    lineStyle: 'curved' | 'straight' | 'angular';
    lineWidth: number;
    colorTheme: string;
    nodeStyle: 'rounded' | 'rectangle' | 'circle' | 'hexagon';
    nodeSpacing: number;
    fontSize: number;
    showGrid: boolean;
    showShadow: boolean;
    bgColor: string;
    gridColor: string;
    nodeColor: string;
    textColor: string;
    lineColor: string;
  };
}

interface NodeLayout {
  node: MindMapNode;
  x: number;
  y: number;
  parent: NodeLayout | null;
}

export function MindmapCanvas({ tree, settings }: MindmapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    render(ctx, canvas.width, canvas.height);
  }, [tree, settings, scale, offset]);

  const render = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // 그리드 그리기
    if (settings.showGrid) {
      drawGrid(ctx, width, height);
    }

    if (!tree) {
      drawEmptyState(ctx, width, height);
      ctx.restore();
      return;
    }

    // 레이아웃 계산
    const layout = calculateLayout(tree, width / scale, height / scale);

    // 연결선 그리기
    drawConnections(ctx, layout);

    // 노드 그리기
    drawNodes(ctx, layout);

    ctx.restore();
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const gridSize = 20;
    const w = width / scale;
    const h = height / scale;
    const startX = -offset.x / scale;
    const startY = -offset.y / scale;

    ctx.strokeStyle = settings.gridColor;
    ctx.lineWidth = 0.5;

    for (let x = Math.floor(startX / gridSize) * gridSize; x < startX + w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, startY + h);
      ctx.stroke();
    }

    for (let y = Math.floor(startY / gridSize) * gridSize; y < startY + h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(startX + w, y);
      ctx.stroke();
    }
  };

  const calculateLayout = (tree: MindMapNode, width: number, height: number): NodeLayout[] => {
    switch (settings.layoutType) {
      case 'radial':
        return calculateRadialLayout(tree, width, height);
      case 'horizontal':
        return calculateHorizontalLayout(tree, width, height);
      case 'vertical':
        return calculateVerticalLayout(tree, width, height);
      case 'tree':
        return calculateTreeLayout(tree, width, height);
      default:
        return calculateRadialLayout(tree, width, height);
    }
  };

  const calculateRadialLayout = (tree: MindMapNode, width: number, height: number): NodeLayout[] => {
    const centerX = width / 2;
    const centerY = height / 2;
    const spacing = settings.nodeSpacing;
    const layout: NodeLayout[] = [];

    const traverse = (node: MindMapNode, depth: number, angle: number, angleSpan: number, parent: NodeLayout | null) => {
      const radius = depth * spacing;
      const x = depth === 0 ? centerX : centerX + Math.cos(angle) * radius;
      const y = depth === 0 ? centerY : centerY + Math.sin(angle) * radius;

      const nodeLayout: NodeLayout = { node, x, y, parent };
      layout.push(nodeLayout);

      if (node.children && node.children.length > 0) {
        const childAngleSpan = angleSpan / node.children.length;
        node.children.forEach((child, index) => {
          const childAngle = angle - angleSpan / 2 + childAngleSpan * (index + 0.5);
          traverse(child, depth + 1, childAngle, childAngleSpan, nodeLayout);
        });
      }
    };

    traverse(tree, 0, 0, Math.PI * 2, null);
    return layout;
  };

  const calculateHorizontalLayout = (tree: MindMapNode, width: number, height: number): NodeLayout[] => {
    const startX = 100;
    const startY = height / 2;
    const spacing = settings.nodeSpacing;
    const layout: NodeLayout[] = [];
    let currentY = startY;

    const traverse = (node: MindMapNode, depth: number, parent: NodeLayout | null) => {
      const x = startX + depth * spacing;
      const y = currentY;
      const nodeLayout: NodeLayout = { node, x, y, parent };
      layout.push(nodeLayout);

      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => {
          currentY += spacing / 2;
          traverse(child, depth + 1, nodeLayout);
        });
      }
    };

    traverse(tree, 0, null);

    // 중앙 정렬
    const minY = Math.min(...layout.map(l => l.y));
    const maxY = Math.max(...layout.map(l => l.y));
    const offsetY = startY - (minY + maxY) / 2;
    layout.forEach(l => l.y += offsetY);

    return layout;
  };

  const calculateVerticalLayout = (tree: MindMapNode, width: number, height: number): NodeLayout[] => {
    const startX = width / 2;
    const startY = 100;
    const spacing = settings.nodeSpacing;
    const layout: NodeLayout[] = [];
    let currentX = startX;

    const traverse = (node: MindMapNode, depth: number, parent: NodeLayout | null) => {
      const x = currentX;
      const y = startY + depth * spacing;
      const nodeLayout: NodeLayout = { node, x, y, parent };
      layout.push(nodeLayout);

      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => {
          currentX += spacing / 2;
          traverse(child, depth + 1, nodeLayout);
        });
      }
    };

    traverse(tree, 0, null);

    // 중앙 정렬
    const minX = Math.min(...layout.map(l => l.x));
    const maxX = Math.max(...layout.map(l => l.x));
    const offsetX = startX - (minX + maxX) / 2;
    layout.forEach(l => l.x += offsetX);

    return layout;
  };

  const calculateTreeLayout = (tree: MindMapNode, width: number, height: number): NodeLayout[] => {
    const startX = width / 2;
    const startY = 100;
    const spacing = settings.nodeSpacing;
    const layout: NodeLayout[] = [];

    const getTreeWidth = (node: MindMapNode): number => {
      if (!node.children || node.children.length === 0) return 1;
      return node.children.reduce((sum, child) => sum + getTreeWidth(child), 0);
    };

    const traverse = (node: MindMapNode, depth: number, left: number, right: number, parent: NodeLayout | null) => {
      const x = (left + right) / 2;
      const y = startY + depth * spacing;
      const nodeLayout: NodeLayout = { node, x, y, parent };
      layout.push(nodeLayout);

      if (node.children && node.children.length > 0) {
        let currentLeft = left;
        node.children.forEach((child) => {
          const childWidth = getTreeWidth(child);
          const childRight = currentLeft + childWidth * spacing;
          traverse(child, depth + 1, currentLeft, childRight, nodeLayout);
          currentLeft = childRight;
        });
      }
    };

    const totalWidth = getTreeWidth(tree) * spacing;
    traverse(tree, 0, startX - totalWidth / 2, startX + totalWidth / 2, null);

    return layout;
  };

  const drawConnections = (ctx: CanvasRenderingContext2D, layout: NodeLayout[]) => {
    ctx.strokeStyle = settings.lineColor;
    ctx.lineWidth = settings.lineWidth;
    ctx.lineCap = 'round';

    layout.forEach(nodeLayout => {
      if (nodeLayout.parent) {
        drawConnection(ctx, nodeLayout.parent.x, nodeLayout.parent.y, nodeLayout.x, nodeLayout.y);
      }
    });
  };

  const drawConnection = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();

    switch (settings.lineStyle) {
      case 'straight':
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        break;

      case 'curved':
        ctx.moveTo(x1, y1);
        const cpx = (x1 + x2) / 2;
        const cpy = (y1 + y2) / 2;
        ctx.quadraticCurveTo(cpx, y1, cpx, cpy);
        ctx.quadraticCurveTo(cpx, y2, x2, y2);
        break;

      case 'angular':
        ctx.moveTo(x1, y1);
        const mx = (x1 + x2) / 2;
        ctx.lineTo(mx, y1);
        ctx.lineTo(mx, y2);
        ctx.lineTo(x2, y2);
        break;
    }

    ctx.stroke();
  };

  const drawNodes = (ctx: CanvasRenderingContext2D, layout: NodeLayout[]) => {
    layout.forEach(nodeLayout => {
      drawNode(ctx, nodeLayout);
    });
  };

  const drawNode = (ctx: CanvasRenderingContext2D, nodeLayout: NodeLayout) => {
    const { node, x, y } = nodeLayout;

    ctx.font = `${settings.fontSize}px sans-serif`;
    const textMetrics = ctx.measureText(node.text || '');
    const padding = 15;
    const width = textMetrics.width + padding * 2;
    const height = settings.fontSize + padding * 2;

    // 그림자
    if (settings.showShadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }

    // 노드 배경
    const color = getNodeColor(node);
    ctx.fillStyle = color;

    switch (settings.nodeStyle) {
      case 'rounded':
        drawRoundedRect(ctx, x - width / 2, y - height / 2, width, height, 8);
        break;
      case 'rectangle':
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        break;
      case 'circle':
        const radius = Math.max(width, height) / 2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'hexagon':
        drawHexagon(ctx, x, y, Math.max(width, height) / 2);
        break;
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // 텍스트
    ctx.fillStyle = settings.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let displayText = node.text || '';
    if (displayText.length > 50) {
      displayText = displayText.substring(0, 47) + '...';
    }
    ctx.fillText(displayText, x, y);

    // 아이콘 표시
    const iconSize = settings.fontSize * 1.2;
    if (node.type === 'code') {
      ctx.fillText('💻', x - width / 2 + iconSize / 2, y - height / 4);
    } else if (node.type === 'table') {
      ctx.fillText('📊', x - width / 2 + iconSize / 2, y - height / 4);
    } else if (node.type === 'list') {
      ctx.fillText('•', x - width / 2 + iconSize / 2, y);
    } else if (node.type === 'link') {
      ctx.fillText('🔗', x - width / 2 + iconSize / 2, y - height / 4);
    } else if (node.type === 'image') {
      ctx.fillText('🖼️', x - width / 2 + iconSize / 2, y - height / 4);
    }
  };

  const drawRoundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
  };

  const drawHexagon = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const hx = x + radius * Math.cos(angle);
      const hy = y + radius * Math.sin(angle);
      if (i === 0) {
        ctx.moveTo(hx, hy);
      } else {
        ctx.lineTo(hx, hy);
      }
    }
    ctx.closePath();
    ctx.fill();
  };

  const getNodeColor = (node: MindMapNode): string => {
    const themes: Record<string, string[]> = {
      default: ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6'],
      ocean: ['#006994', '#0091bc', '#00b4d8', '#48cae4', '#90e0ef'],
      forest: ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2'],
      sunset: ['#d62828', '#f77f00', '#fcbf49', '#eae2b7', '#003049'],
      monochrome: ['#2b2d42', '#8d99ae', '#edf2f4', '#ef233c', '#d90429']
    };

    const themeColors = themes[settings.colorTheme] || themes.default;

    if (node.type === 'root') return settings.nodeColor;
    if (node.level) return themeColors[(node.level - 1) % themeColors.length];
    return themeColors[node.id % themeColors.length];
  };

  const drawEmptyState = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#95a5a6';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('왼쪽 에디터에 마크다운을 입력하세요', width / (2 * scale), height / (2 * scale));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale(prev => Math.max(0.1, Math.min(3, prev * delta)));
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(3, prev * 1.2));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(0.1, prev * 0.8));
  };

  const handleReset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'mindmap.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b">
        <h2 className="text-lg font-semibold text-gray-800">🗺️ 마인드맵 시각화</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="w-4 h-4 mr-1" />
            확대
          </Button>
          <Button variant="outline" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="w-4 h-4 mr-1" />
            축소
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RefreshCw className="w-4 h-4 mr-1" />
            초기화
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            내보내기
          </Button>
        </div>
      </div>
      <div ref={containerRef} className="flex-1 overflow-hidden" style={{ backgroundColor: settings.bgColor }}>
        <canvas
          ref={canvasRef}
          className="cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        />
      </div>
    </div>
  );
}
