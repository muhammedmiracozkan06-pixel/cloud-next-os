import React, { useRef, useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';

export const PaintApp: React.FC = () => {
  const { createFile, fileSystem, addNotification } = useOS();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<'brush' | 'eraser' | 'line' | 'rect' | 'circle'>('brush');
  const [color, setColor] = useState('#0ea5e9');
  const [brushSize, setBrushSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [snapshot, setSnapshot] = useState<ImageData | null>(null);

  const colors = [
    '#000000', '#ffffff', '#ef4444', '#f97316', '#f59e0b',
    '#10b981', '#06b6d4', '#0ea5e9', '#6366f1', '#a855f7',
    '#ec4899', '#78716c', '#64748b', '#e2e8f0'
  ];

  // Initialize canvas background white
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);
    setIsDrawing(true);
    setStartPos(coords);
    setSnapshot(ctx.getImageData(0, 0, canvas.width, canvas.height));

    if (tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else if (snapshot) {
      ctx.putImageData(snapshot, 0, 0);
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.fillStyle = color;

      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(startPos.x, startPos.y, coords.x - startPos.x, coords.y - startPos.y);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(coords.x - startPos.x, 2) + Math.pow(coords.y - startPos.y, 2));
        ctx.beginPath();
        ctx.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSaveToDownloads = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `cizim_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Also save in virtual pictures folder
    const picturesFolder = fileSystem.find((f) => f.id === 'pictures') || fileSystem[0];
    createFile(`Cizim_${Math.floor(Math.random() * 1000)}.png`, picturesFolder.id, dataUrl, 'image');
    addNotification('Çizim Kaydedildi', 'Resim başarıyla Resimler klasörüne ve cihazınıza kaydedildi.', 'success', 'Image');
  };

  return (
    <div id="paint-app" className="h-full flex flex-col bg-slate-950 text-slate-200 select-none text-xs">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-slate-800 bg-slate-900/80">
        {/* Tools */}
        <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setTool('brush')}
            className={`p-1.5 rounded ${tool === 'brush' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Fırça"
          >
            <Icon name="Brush" size={15} />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-1.5 rounded ${tool === 'eraser' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Silgi"
          >
            <Icon name="Eraser" size={15} />
          </button>
          <button
            onClick={() => setTool('line')}
            className={`p-1.5 rounded ${tool === 'line' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Çizgi"
          >
            <Icon name="Minus" size={15} />
          </button>
          <button
            onClick={() => setTool('rect')}
            className={`p-1.5 rounded ${tool === 'rect' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Dikdörtgen"
          >
            <Icon name="Square" size={15} />
          </button>
          <button
            onClick={() => setTool('circle')}
            className={`p-1.5 rounded ${tool === 'circle' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Daire"
          >
            <Icon name="Circle" size={15} />
          </button>
        </div>

        {/* Brush Size */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400">Kalınlık:</span>
          <input
            type="range"
            min="1"
            max="32"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-20 accent-sky-500 cursor-pointer"
          />
          <span className="font-mono text-[11px] text-slate-300 w-4">{brushSize}</span>
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`w-5 h-5 rounded-full border transition-transform ${
                color === c ? 'scale-125 border-white shadow-md' : 'border-slate-700 hover:scale-110'
              }`}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-6 h-6 rounded border-none bg-transparent cursor-pointer ml-1"
            title="Özel Renk Seç"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <Icon name="Trash2" size={13} />
            <span>Temizle</span>
          </button>
          <button
            onClick={handleSaveToDownloads}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500 hover:bg-sky-400 text-white font-medium shadow transition-colors"
          >
            <Icon name="Download" size={13} />
            <span>Kaydet / İndir</span>
          </button>
        </div>
      </div>

      {/* Canvas Workspace */}
      <div className="flex-1 bg-slate-900/50 p-4 flex items-center justify-center overflow-auto">
        <canvas
          ref={canvasRef}
          width={800}
          height={550}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          className="bg-white rounded-lg shadow-2xl cursor-crosshair border border-slate-700"
        />
      </div>
    </div>
  );
};
