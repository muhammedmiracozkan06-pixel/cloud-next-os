export interface WallpaperOption {
  id: string;
  name: string;
  type: 'css' | 'gradient' | 'image';
  preview: string;
  value: string; // CSS style or background definition
}

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'elegant-dark',
    name: 'Zarif Karanlık (Varsayılan)',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #1e293b 0%, #09090b 80%)',
    value: 'radial-gradient(circle at 50% -20%, #1e293b 0%, #09090b 80%)'
  },
  {
    id: 'cyber-aurora',
    name: 'Siber Aurora',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #0369a1 80%, #047857 100%)',
    value: 'radial-gradient(ellipse at 80% 20%, rgba(56, 189, 248, 0.25) 0%, transparent 50%), radial-gradient(ellipse at 20% 80%, rgba(168, 85, 247, 0.22) 0%, transparent 50%), linear-gradient(135deg, #0b0f19 0%, #0f172a 40%, #172554 75%, #082f49 100%)'
  },
  {
    id: 'deep-space',
    name: 'Derin Uzay Nebulası',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #09090b 0%, #2e1065 50%, #4c1d95 100%)',
    value: 'radial-gradient(circle at 50% 30%, rgba(217, 70, 239, 0.28) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.2) 0%, transparent 50%), linear-gradient(135deg, #030712 0%, #111827 50%, #1e1b4b 100%)'
  },
  {
    id: 'sunset-cloud',
    name: 'Bulut Gün Batımı',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #431407 0%, #7c2d12 40%, #c2410c 70%, #f97316 100%)',
    value: 'radial-gradient(circle at 70% 20%, rgba(251, 146, 60, 0.3) 0%, transparent 60%), linear-gradient(135deg, #18181b 0%, #27272a 40%, #431407 70%, #7c2d12 100%)'
  },
  {
    id: 'emerald-flow',
    name: 'Zümrüt Akışı',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #022c22 0%, #064e3b 50%, #047857 100%)',
    value: 'radial-gradient(circle at 30% 70%, rgba(52, 211, 153, 0.25) 0%, transparent 55%), linear-gradient(135deg, #022c22 0%, #064e3b 40%, #0f172a 100%)'
  },
  {
    id: 'nordic-frost',
    name: 'İskandinav Buzulu (Açık)',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #38bdf8 100%)',
    value: 'radial-gradient(circle at 20% 20%, rgba(186, 230, 253, 0.8) 0%, transparent 50%), linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 45%, #bae6fd 80%, #7dd3fc 100%)'
  },
  {
    id: 'matte-dark',
    name: 'Mat Gece Siyahı',
    type: 'gradient',
    preview: 'linear-gradient(135deg, #18181b 0%, #09090b 100%)',
    value: 'linear-gradient(135deg, #121316 0%, #09090b 100%)'
  }
];

export const ACCENT_COLORS = [
  { name: 'Zarif Mavi', value: '#3b82f6' },
  { name: 'Bulut Cam Göbeği', value: '#0ea5e9' },
  { name: 'Siber Mor', value: '#8b5cf6' },
  { name: 'Zümrüt Yeşili', value: '#10b981' },
  { name: 'Kozmik Gül', value: '#f43f5e' },
  { name: 'Günbatımı Turuncusu', value: '#f97316' },
  { name: 'Platin Titanyum', value: '#71717a' }
];
