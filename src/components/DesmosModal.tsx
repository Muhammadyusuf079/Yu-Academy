'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  ExternalLink,
  Calculator,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Plus,
  Trash2,
  EyeOff,
  Sliders,
  Maximize2,
  Minimize2,
  Lock,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { useGamification } from '@/lib/xp-store';

interface DesmosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ExprRow {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
}

const ROW_COLORS = ['#38bdf8', '#10b981', '#c084fc', '#f59e0b', '#fb7185'];

/**
 * Safe recursive-descent math parser supporting:
 * +, -, *, /, ^ (standard math precedence: -x^2 = -(x^2))
 * Implicit multiplication: 2x, 3(x+1), (x+1)(x-2), 2sin(x), kx
 * Constants: pi, e | Variables: x, k
 * Functions: sin, cos, tan, abs, sqrt, ln, log, exp, floor, ceil
 */
function compileMathExpr(raw: string): ((x: number, k: number) => number | null) | null {
  const cleaned = raw.trim().replace(/^y\d*\s*=\s*/i, '').replace(/²/g, '^2').replace(/³/g, '^3');
  if (!cleaned) return null;

  type Token =
    | { type: 'num'; val: number }
    | { type: 'id'; val: string }
    | { type: 'op'; val: string }
    | { type: 'lparen' }
    | { type: 'rparen' };

  const tokens: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        numStr += cleaned[i++];
      }
      const parsed = Number(numStr);
      if (isNaN(parsed)) return null;
      tokens.push({ type: 'num', val: parsed });
      continue;
    }
    if (/[a-zA-Zπ]/.test(ch)) {
      let idStr = '';
      while (i < cleaned.length && /[a-zA-Zπ]/.test(cleaned[i])) {
        idStr += cleaned[i++];
      }
      const lower = idStr === 'π' ? 'pi' : idStr.toLowerCase();
      const known = ['sin', 'cos', 'tan', 'abs', 'sqrt', 'ln', 'log', 'exp', 'floor', 'ceil', 'pi'];
      if (known.includes(lower)) {
        tokens.push({ type: 'id', val: lower });
      } else {
        for (const c of lower) {
          tokens.push({ type: 'id', val: c });
        }
      }
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    return null;
  }

  const withMul: Token[] = [];
  const fnNames = new Set(['sin', 'cos', 'tan', 'abs', 'sqrt', 'ln', 'log', 'exp', 'floor', 'ceil']);
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    withMul.push(curr);
    const next = tokens[idx + 1];
    if (!next) continue;

    const currEndsOperand =
      curr.type === 'num' ||
      curr.type === 'rparen' ||
      (curr.type === 'id' && !fnNames.has(curr.val));
    const nextStartsOperand =
      next.type === 'num' || next.type === 'lparen' || next.type === 'id';

    if (currEndsOperand && nextStartsOperand) {
      withMul.push({ type: 'op', val: '*' });
    }
  }

  return (x: number, k: number): number | null => {
    let pos = 0;
    const peek = () => withMul[pos];
    const consume = () => withMul[pos++];

    const parseExpr = (): number => {
      let left = parseTerm();
      while (peek()?.type === 'op' && ((peek() as { type: 'op'; val: string }).val === '+' || (peek() as { type: 'op'; val: string }).val === '-')) {
        const op = (consume() as { type: 'op'; val: string }).val;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseUnary();
      while (peek()?.type === 'op' && ((peek() as { type: 'op'; val: string }).val === '*' || (peek() as { type: 'op'; val: string }).val === '/')) {
        const op = (consume() as { type: 'op'; val: string }).val;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      if (peek()?.type === 'op' && ((peek() as { type: 'op'; val: string }).val === '-' || (peek() as { type: 'op'; val: string }).val === '+')) {
        const op = (consume() as { type: 'op'; val: string }).val;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    };

    const parsePower = (): number => {
      const base = parsePrimary();
      if (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val === '^') {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) return NaN;
      if (tok.type === 'num') {
        consume();
        return tok.val;
      }
      if (tok.type === 'lparen') {
        consume();
        const val = parseExpr();
        if (peek()?.type === 'rparen') consume();
        return val;
      }
      if (tok.type === 'id') {
        consume();
        const name = tok.val;
        if (name === 'x') return x;
        if (name === 'k') return k;
        if (name === 'pi') return Math.PI;
        if (name === 'e') return Math.E;

        let arg = NaN;
        if (peek()?.type === 'lparen') {
          consume();
          arg = parseExpr();
          if (peek()?.type === 'rparen') consume();
        } else {
          arg = parseUnary();
        }
        switch (name) {
          case 'sin': return Math.sin(arg);
          case 'cos': return Math.cos(arg);
          case 'tan': return Math.tan(arg);
          case 'abs': return Math.abs(arg);
          case 'sqrt': return Math.sqrt(arg);
          case 'ln': return Math.log(arg);
          case 'log': return Math.log10(arg);
          case 'exp': return Math.exp(arg);
          case 'floor': return Math.floor(arg);
          case 'ceil': return Math.ceil(arg);
          default: return NaN;
        }
      }
      return NaN;
    };

    try {
      const res = parseExpr();
      if (pos !== withMul.length) return null;
      return typeof res === 'number' && !isNaN(res) && isFinite(res) ? res : null;
    } catch {
      return null;
    }
  };
}

export default function DesmosModal({ isOpen, onClose }: DesmosModalProps) {
  const { tx } = useLanguage();
  const { quota } = useGamification();
  const [activeTab, setActiveTab] = useState<'canvas' | 'desmos'>('canvas');
  const [isExpanded, setIsExpanded] = useState(false);

  const [rows, setRows] = useState<ExprRow[]>([
    { id: 'r1', expr: 'x^2 - 4x + 3', color: ROW_COLORS[0], visible: true },
    { id: 'r2', expr: '-0.5x + 3', color: ROW_COLORS[1], visible: true },
  ]);
  const [activeRowId, setActiveRowId] = useState<string>('r1');
  const [kSlider, setKSlider] = useState<number>(17);
  const [zoom, setZoom] = useState<number>(38);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ active: boolean; startX: number; startY: number; origPanX: number; origPanY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const presets = [
    { label: 'Parabola & Chiziq Kesishuvi', f1: 'x^2 - 4x + 3', f2: '-0.5x + 3', k: 0 },
    { label: 'SAT Tangency (k Slider)', f1: '2x^2 - 12x + k', f2: '4x - 15', k: 17 },
    { label: "Eksponensial O'sish (1.5^x)", f1: '2 * 1.5^x', f2: '5', k: 0 },
    { label: 'Modul Tenglamasi |2x - 4|', f1: 'abs(2x - 4) - 3', f2: '1', k: 0 },
    { label: 'Trigonometriya sin(x) & cos(x)', f1: '2sin(x)', f2: 'cos(2x)', k: 0 },
    { label: 'Kubik & Ildiz Funksiyasi', f1: '0.2(x - 1)^3 - 1', f2: 'sqrt(x + 4)', k: 0 },
  ];

  const usesK = rows.some((r) => /\bk\b/i.test(r.expr));

  const updateRowExpr = (id: string, expr: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, expr } : r)));
  };

  const toggleRowVisible = (id: string) => {
    sound.playClick();
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)));
  };

  const addRow = () => {
    if (rows.length >= quota.maxDesmosExprs) return;
    sound.playClick();
    const newId = 'r' + Date.now();
    const nextColor = ROW_COLORS[rows.length % ROW_COLORS.length];
    setRows((prev) => [...prev, { id: newId, expr: '', color: nextColor, visible: true }]);
    setActiveRowId(newId);
  };

  const removeRow = (id: string) => {
    if (rows.length <= 1) return;
    sound.playClick();
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const insertToken = (token: string) => {
    sound.playClick();
    setRows((prev) =>
      prev.map((r) => (r.id === activeRowId ? { ...r, expr: r.expr + token } : r))
    );
  };

  const drawGraph = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || activeTab !== 'canvas' || !isOpen) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(200, Math.floor(rect.width));
    const height = Math.max(200, Math.floor(rect.height));
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    const centerX = width / 2 + panX;
    const centerY = height / 2 + panY;

    ctx.fillStyle = '#090f1e';
    ctx.fillRect(0, 0, width, height);

    let step = 1;
    if (zoom < 18) step = 5;
    else if (zoom < 30) step = 2;
    else if (zoom > 90) step = 0.5;

    const minXUnit = Math.floor(-centerX / zoom / step) * step;
    const maxXUnit = Math.ceil((width - centerX) / zoom / step) * step;
    const minYUnit = Math.floor(-(height - centerY) / zoom / step) * step;
    const maxYUnit = Math.ceil(centerY / zoom / step) * step;

    const minorStep = step / 4;
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
    for (let u = minXUnit; u <= maxXUnit; u += minorStep) {
      const px = centerX + u * zoom;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    for (let v = minYUnit; v <= maxYUnit; v += minorStep) {
      const py = centerY - v * zoom;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';

    for (let u = minXUnit; u <= maxXUnit; u = Number((u + step).toFixed(4))) {
      const px = centerX + u * zoom;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();

      if (Math.abs(u) > 1e-6) {
        const labelY = Math.min(Math.max(centerY + 14, 14), height - 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(String(Number(u.toFixed(1))), px + 3, labelY);
      }
    }

    for (let v = minYUnit; v <= maxYUnit; v = Number((v + step).toFixed(4))) {
      const py = centerY - v * zoom;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();

      if (Math.abs(v) > 1e-6) {
        const labelX = Math.min(Math.max(centerX + 6, 6), width - 30);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(String(Number(v.toFixed(1))), labelX, py - 4);
      }
    }

    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('0', centerX + 5, centerY + 13);

    const compiled = rows
      .filter((r) => r.visible && r.expr.trim())
      .map((r) => ({ ...r, fn: compileMathExpr(r.expr) }))
      .filter((r) => r.fn !== null) as Array<ExprRow & { fn: (x: number, k: number) => number | null }>;

    compiled.forEach((row) => {
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = row.color;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      let started = false;
      let prevPy: number | null = null;

      for (let px = 0; px <= width; px += 1) {
        const x = (px - centerX) / zoom;
        const y = row.fn(x, kSlider);
        if (y !== null && Math.abs(y) < 1e5) {
          const py = centerY - y * zoom;
          if (prevPy !== null && Math.abs(py - prevPy) > height * 0.9) {
            started = false;
          }
          if (py >= -200 && py <= height + 200) {
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
            prevPy = py;
          } else {
            started = false;
            prevPy = null;
          }
        } else {
          started = false;
          prevPy = null;
        }
      }
      ctx.stroke();

      const y0 = row.fn(0, kSlider);
      if (y0 !== null) {
        const px0 = centerX;
        const py0 = centerY - y0 * zoom;
        if (py0 >= 6 && py0 <= height - 6 && px0 >= 6 && px0 <= width - 6) {
          ctx.fillStyle = row.color;
          ctx.beginPath();
          ctx.arc(px0, py0, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    const drawnPoints: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < compiled.length; i++) {
      for (let j = i + 1; j < compiled.length; j++) {
        const f1 = compiled[i].fn;
        const f2 = compiled[j].fn;
        const xLeft = -centerX / zoom;
        const xRight = (width - centerX) / zoom;
        const sampleStep = (xRight - xLeft) / 360;

        let prevX = xLeft;
        let prevDiff: number | null = null;
        {
          const a = f1(prevX, kSlider);
          const b = f2(prevX, kSlider);
          if (a !== null && b !== null) prevDiff = a - b;
        }

        for (let sx = xLeft + sampleStep; sx <= xRight; sx += sampleStep) {
          const a = f1(sx, kSlider);
          const b = f2(sx, kSlider);
          const diff = a !== null && b !== null ? a - b : null;

          if (prevDiff !== null && diff !== null && (prevDiff * diff <= 0 || Math.abs(diff) < 0.02)) {
            let lo = prevX;
            let hi = sx;
            let dLo = prevDiff;
            for (let iter = 0; iter < 18; iter++) {
              const mid = (lo + hi) / 2;
              const m1 = f1(mid, kSlider);
              const m2 = f2(mid, kSlider);
              if (m1 === null || m2 === null) break;
              const dMid = m1 - m2;
              if (dLo * dMid <= 0) {
                hi = mid;
              } else {
                lo = mid;
                dLo = dMid;
              }
            }
            const ix = (lo + hi) / 2;
            const iy1 = f1(ix, kSlider);
            const iy2 = f2(ix, kSlider);
            if (iy1 !== null && iy2 !== null && Math.abs(iy1 - iy2) < 0.15) {
              const tooClose = drawnPoints.some((p) => Math.hypot(p.x - ix, p.y - iy1) * zoom < 18);
              if (!tooClose) {
                drawnPoints.push({ x: ix, y: iy1 });
                const px = centerX + ix * zoom;
                const py = centerY - iy1 * zoom;
                if (px >= 0 && px <= width && py >= 0 && py <= height) {
                  ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
                  ctx.beginPath();
                  ctx.arc(px, py, 9, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.fillStyle = '#facc15';
                  ctx.beginPath();
                  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.strokeStyle = '#090f1e';
                  ctx.lineWidth = 1.5;
                  ctx.stroke();

                  const label = `(${Number(ix.toFixed(2))}, ${Number(iy1.toFixed(2))})`;
                  ctx.font = 'bold 11px "JetBrains Mono", monospace';
                  const tw = ctx.measureText(label).width;
                  const lx = Math.min(px + 10, width - tw - 14);
                  const ly = Math.max(py - 10, 20);
                  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                  ctx.fillRect(lx - 4, ly - 12, tw + 8, 16);
                  ctx.fillStyle = '#fef08a';
                  ctx.fillText(label, lx, ly);
                }
              }
            }
          }
          prevX = sx;
          prevDiff = diff;
        }
      }
    }

    if (hoverCoord) {
      const hpx = centerX + hoverCoord.x * zoom;
      const hpy = centerY - hoverCoord.y * zoom;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hpx, 0);
      ctx.lineTo(hpx, height);
      ctx.moveTo(0, hpy);
      ctx.lineTo(width, hpy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }, [activeTab, isOpen, rows, kSlider, zoom, panX, panY, hoverCoord]);

  useEffect(() => {
    drawGraph();
  }, [drawGraph]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'canvas' || !containerRef.current) return;
    const ro = new ResizeObserver(() => drawGraph());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [isOpen, activeTab, drawGraph]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: panX,
      origPanY: panY,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (draggingRef.current.active) {
      setPanX(draggingRef.current.origPanX + (e.clientX - draggingRef.current.startX));
      setPanY(draggingRef.current.origPanY + (e.clientY - draggingRef.current.startY));
    }

    const centerX = rect.width / 2 + panX;
    const centerY = rect.height / 2 + panY;
    setHoverCoord({
      x: (mx - centerX) / zoom,
      y: (centerY - my) / zoom,
    });
  };

  const handleMouseUp = () => {
    draggingRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((prev) => Math.max(10, Math.min(140, Math.round(prev * factor))));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative bg-slate-950 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all ${
          isExpanded ? 'w-full h-[96vh]' : 'w-full max-w-6xl h-[88vh]'
        }`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30 shadow-inner">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>Digital SAT Desmos Studio</span>
                <span className="text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  College Board 2026
                </span>
              </h3>
              <p className="text-xs text-slate-400 hidden sm:block">
                {tx(
                  "Retina Grafik Dvigateli • k-Slayder • Avto-Kesishuv Nuqtalari",
                  "Графический движок Retina • Слайдер k • Точки пересечения",
                  "Retina Graphing Engine • k-Slider • Auto-Intersection Solver"
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors hidden sm:inline-flex"
              title={isExpanded ? tx('Kichraytirish', 'Свернуть', 'Restore') : tx('Kattalashtirish', 'Развернуть', 'Expand')}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <a
              href="https://www.desmos.com/calculator"
              target="_blank"
              rel="noreferrer"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors hidden sm:inline-flex"
              title={tx('desmos.com da ochish', 'Открыть на desmos.com', 'Open on desmos.com')}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              aria-label={tx('Yopish', 'Закрыть', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode & Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-slate-900/70 border-b border-slate-800 text-xs">
          <div className="flex gap-2">
            <button
              onClick={() => { sound.playClick(); setActiveTab('canvas'); }}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'canvas'
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tx("Yu Grafik Kalkulyator (Oflayn)", "Графический калькулятор Yu (Офлайн)", "Yu Graphing Calculator (Offline)")}</span>
            </button>
            <button
              onClick={() => { sound.playClick(); setActiveTab('desmos'); }}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'desmos'
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>Desmos.com Rasmiy</span>
              {!quota.allowDesmosWeb && <Lock className="w-3 h-3 text-amber-400" />}
            </button>
          </div>

          {activeTab === 'canvas' && (
            <div className="flex items-center gap-1.5">
              {hoverCoord && (
                <span className="hidden md:inline-block px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 font-mono text-[11px] text-cyan-300 mr-2">
                  x: {hoverCoord.x.toFixed(2)} | y: {hoverCoord.y.toFixed(2)}
                </span>
              )}
              <button
                onClick={() => setZoom((prev) => Math.min(140, Math.round(prev * 1.2)))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                title="Yaqinlashtirish"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom((prev) => Math.max(10, Math.round(prev * 0.8)))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                title="Uzoqlashtirish"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setZoom(38); setPanX(0); setPanY(0); }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 font-semibold"
                title="Markazga qaytarish"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tiklash</span>
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        {activeTab === 'canvas' ? (
          <div className="flex-1 flex flex-col md:flex-row bg-slate-950 overflow-hidden min-h-0">
            {/* Left Sidebar */}
            <div className="w-full md:w-[340px] bg-slate-900/95 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-4 overflow-y-auto shrink-0 max-h-[42vh] md:max-h-full">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Funksiyalar ({rows.length}/{Number.isFinite(quota.maxDesmosExprs) ? quota.maxDesmosExprs : '∞'})
                </span>
                {rows.length < quota.maxDesmosExprs ? (
                  <button
                    onClick={addRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 text-[11px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Qo&apos;shish</span>
                  </button>
                ) : !quota.fullAccess ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                    <Lock className="w-3 h-3" /> Limit
                  </span>
                ) : null}
              </div>

              <div className="space-y-2.5">
                {rows.map((row, idx) => {
                  const isValid = !row.expr.trim() || compileMathExpr(row.expr) !== null;
                  const isFocused = activeRowId === row.id;
                  return (
                    <div
                      key={row.id}
                      onClick={() => setActiveRowId(row.id)}
                      className={`p-2.5 rounded-2xl border transition-all ${
                        isFocused
                          ? 'bg-slate-950 border-cyan-500/60 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); toggleRowVisible(row.id); }}
                          className="w-6 h-6 rounded-lg flex items-center justify-center border border-slate-700 bg-slate-900 shrink-0"
                          title={row.visible ? 'Yashirish' : "Ko'rsatish"}
                        >
                          {row.visible ? (
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: row.color }} />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          )}
                        </button>
                        <span className="text-[11px] font-mono font-bold text-slate-400">y{idx + 1} =</span>
                        <input
                          type="text"
                          value={row.expr}
                          onChange={(e) => updateRowExpr(row.id, e.target.value)}
                          onFocus={() => setActiveRowId(row.id)}
                          placeholder="Masalan: x^2 - 4x + 3"
                          className={`flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-mono focus:outline-none ${
                            isValid ? 'text-white' : 'text-rose-400'
                          }`}
                        />
                        {rows.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeRow(row.id); }}
                            className="p-1 text-slate-500 hover:text-rose-400 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      {!isValid && (
                        <span className="text-[10px] text-rose-400 font-medium block pl-8">
                          Formula sintaksisini tekshiring (masalan: 2x^2 - 3x + 1)
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {usesK && (
                quota.allowDesmosKSlider ? (
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Parametr slayder: k =</span>
                      </span>
                      <span className="font-mono font-black text-amber-200 bg-slate-900 px-2 py-0.5 rounded-lg border border-amber-500/30">
                        {kSlider}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={35}
                      step={0.5}
                      value={kSlider}
                      onChange={(e) => setKSlider(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-slate-800/60 border border-amber-500/30 text-[11px] text-amber-300 font-semibold flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>k-parametr slayderi Plus, Pro va Premium tariflarida ochiladi.</span>
                  </div>
                )
              )}

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Tezkor Matematik Tugmalar:
                </span>
                <div className="grid grid-cols-5 gap-1.5 font-mono text-xs">
                  {['x^2', 'sqrt(', 'abs(', 'sin(', 'cos(', '(', ')', '^', 'pi', 'k'].map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => insertToken(tok)}
                      className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 font-bold transition-colors cursor-pointer"
                    >
                      {tok}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  SAT Hard Module 2 Andozalar:
                </span>
                <div className="space-y-1.5">
                  {presets.map((p, idx) => {
                    const presetLocked = !quota.fullAccess && idx >= quota.maxDesmosPresets;
                    return (
                      <button
                        key={idx}
                        disabled={presetLocked}
                        onClick={() => {
                          if (presetLocked) {
                            sound.playError();
                            return;
                          }
                          sound.playClick();
                          setRows([
                            { id: 'r1', expr: p.f1, color: ROW_COLORS[0], visible: true },
                            { id: 'r2', expr: p.f2, color: ROW_COLORS[1], visible: true },
                          ]);
                          setKSlider(p.k);
                          setZoom(38);
                          setPanX(0);
                          setPanY(0);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs border transition-all flex items-center justify-between ${
                          presetLocked
                            ? 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed opacity-70'
                            : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 hover:border-cyan-500 text-slate-300 hover:text-white cursor-pointer'
                        }`}
                      >
                        <span className="truncate pr-2">{p.label}</span>
                        {presetLocked ? (
                          <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : (
                          <span className="text-[10px] text-cyan-400 font-mono shrink-0">Yuklash →</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Canvas */}
            <div ref={containerRef} className="flex-1 relative w-full h-full bg-[#090f1e] min-h-[280px]">
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={() => { handleMouseUp(); setHoverCoord(null); }}
                onWheel={handleWheel}
                className="w-full h-full block cursor-grab active:cursor-grabbing"
              />
              <div className="absolute bottom-3 left-3 text-[11px] text-slate-400 font-mono bg-slate-900/85 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800 pointer-events-none">
                Sichqoncha bilan suring • G&apos;ildirak bilan masshtablang
              </div>
              <div className="absolute bottom-3 right-3 text-[11px] text-amber-300 font-mono bg-slate-900/85 backdrop-blur px-2.5 py-1 rounded-lg border border-amber-500/30 pointer-events-none">
                ● Sariq nuqta = Kesishuv
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 w-full bg-slate-950 relative flex flex-col">
            {!quota.allowDesmosWeb ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                  <Lock className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-black text-white">
                  {tx("Desmos.com Rasmiy Rejimi — Pro va Premium", "Официальный Desmos.com — Pro и Premium", "Official Desmos.com — Pro & Premium")}
                </h4>
                <p className="text-sm text-slate-400 max-w-md">
                  {tx(
                    "Bepul va Plus tariflarida o'rnatilgan Yu Grafik Kalkulyator ochiq. Rasmiy Desmos.com integratsiyasi Pro va Premium tariflarida ishlaydi.",
                    "В тарифах Бесплатный и Plus доступен встроенный калькулятор Yu. Официальный Desmos.com открывается в Pro и Premium.",
                    "The built-in Yu Graphing Calculator is open on Free & Plus. Official Desmos.com embeds unlock on Pro & Premium."
                  )}
                </p>
                <button
                  onClick={() => { sound.playClick(); setActiveTab('canvas'); }}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
                >
                  {tx("Yu Kalkulyatoriga qaytish", "Вернуться к калькулятору Yu", "Back to Yu Calculator")}
                </button>
              </div>
            ) : (
              <iframe
                src="https://www.desmos.com/calculator?embed"
                title="Desmos Graphing Calculator"
                className="w-full flex-1 border-0 bg-white"
                allow="fullscreen"
              />
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>💡 <b>SAT Strategiyasi:</b> Parametrli tenglamalarda &ldquo;k&rdquo; harfini kiriting va slayder yordamida urinish nuqtasini 1 soniyada toping.</span>
          <span className="text-emerald-400 font-mono font-bold">College Board Digital SAT Approved</span>
        </div>
      </div>
    </div>
  );
}
