'use client';

import React from 'react';
import { X, BookOpen, Lock } from 'lucide-react';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { useGamification } from '@/lib/xp-store';

interface FormulaSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FormulaSheetModal({ isOpen, onClose }: FormulaSheetModalProps) {
  const { tx } = useLanguage();
  const { quota } = useGamification();
  if (!isOpen) return null;

  const unlockSec2 = quota.fullAccess || quota.maxFormulaSections >= 2;
  const unlockSec3Plus = quota.fullAccess || quota.maxFormulaSections >= 4;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                College Board Official SAT Math Reference Sheet
              </h3>
              <p className="text-xs text-slate-400">
                {tx(
                  'Imtihon paytida taqdim etiladigan rasmiy formulalar',
                  'Официальный лист формул, предоставляемый на экзамене',
                  'Official formulas provided during the Digital SAT exam'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-200 text-sm">

          {/* Section 1: 2D Geometry */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
              {tx('1. 2D Geometriya Formulalari', '1. Формулы 2D геометрии', '1. 2D Geometry Formulas')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Doira Yuzi', 'Площадь круга', 'Circle Area')}</span>
                <span className="text-lg font-mono font-bold text-white">A = π r²</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Aylana Uzunligi', 'Длина окружности', 'Circumference')}</span>
                <span className="text-lg font-mono font-bold text-white">C = 2 π r</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                <span className="text-xs font-bold text-slate-400 block mb-1">{tx("To'g'ri to'rtburchak", 'Прямоугольник', 'Rectangle Area')}</span>
                <span className="text-lg font-mono font-bold text-white">A = l · w</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Uchburchak Yuzi', 'Площадь треугольника', 'Triangle Area')}</span>
                <span className="text-lg font-mono font-bold text-white">A = ½ b · h</span>
              </div>
            </div>
          </div>

          {/* Section 2: Special Right Triangles & Pythagorean */}
          <div className="relative">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3 flex items-center gap-2">
              <span>{tx('2. Pifagor Teoremasi & Maxsus Uchburchaklar', '2. Теорема Пифагора и особые треугольники', '2. Pythagorean Theorem & Special Right Triangles')}</span>
              {!unlockSec2 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black">
                  <Lock className="w-3 h-3" /> PLUS+
                </span>
              )}
            </h4>
            {!unlockSec2 ? (
              <div className="p-5 rounded-xl bg-slate-800/40 border border-dashed border-amber-500/30 text-center space-y-1.5">
                <p className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  {tx("Pifagor va 45-45-90 / 30-60-90 uchburchak formulalari Plus, Pro va Premium tariflarida ochiladi.", 'Формулы Пифагора и особых треугольников доступны в тарифах Plus, Pro и Premium.', 'Pythagorean & Special Right Triangle formulas unlock in Plus, Pro, and Premium.')}
                </p>
                <p className="text-[11px] text-slate-400">
                  {tx(`Joriy tarif limiti: ${quota.maxFormulaSections} ta bo'lim`, `Лимит текущего тарифа: ${quota.maxFormulaSections} раздел`, `Current plan limit: ${quota.maxFormulaSections} section`)}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Pifagor Teoremasi', 'Теорема Пифагора', 'Pythagorean Theorem')}</span>
                  <span className="text-lg font-mono font-bold text-white">a² + b² = c²</span>
                  <p className="text-[11px] text-slate-400 mt-1">{tx('Gipotenuza c uchun', 'Для гипотенузы c', 'For hypotenuse c')}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">45° - 45° - 90°</span>
                  <span className="text-lg font-mono font-bold text-cyan-300">x : x : x√2</span>
                  <p className="text-[11px] text-slate-400 mt-1">{tx("Teng yonli to'g'ri burchakli", 'Равнобедренный прямоугольный', 'Isosceles right triangle')}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">30° - 60° - 90°</span>
                  <span className="text-lg font-mono font-bold text-cyan-300">x : x√3 : 2x</span>
                  <p className="text-[11px] text-slate-400 mt-1">{tx('Gipotenuza 2x, 60° qarshisi x√3', 'Гипотенуза 2x, напротив 60° — x√3', 'Hypotenuse 2x, opposite 60° is x√3')}</p>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: 3D Geometry */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-2">
              <span>{tx('3. 3D Fazoviy Shakllar Hajmi (Volume)', '3. Объёмы 3D фигур (Volume)', '3. 3D Geometry Volume Formulas')}</span>
              {!unlockSec3Plus && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black">
                  <Lock className="w-3 h-3" /> PRO / VIP
                </span>
              )}
            </h4>
            {!unlockSec3Plus ? (
              <div className="p-5 rounded-xl bg-slate-800/40 border border-dashed border-amber-500/30 text-center space-y-1.5">
                <p className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  {tx("3D Hajm formulalari (Sfera, Konus, Silindr) va Muhim Qoidalar Pro va Premium tariflarida ochiladi.", '3D формулы объёма и ключевые правила открываются в тарифах Pro и Premium.', '3D Volume formulas & Key Geometric Facts unlock in Pro and Premium plans.')}
                </p>
                <p className="text-[11px] text-slate-400">
                  {tx(`Joriy tarifda ${quota.maxFormulaSections} ta formula bo'limi ochiq`, `В текущем тарифе открыто разделов: ${quota.maxFormulaSections}`, `${quota.maxFormulaSections} sections unlocked on current plan`)}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">{tx("To'g'ri burchakli quti", 'Параллелепипед', 'Rectangular Prism')}</span>
                  <span className="text-base font-mono font-bold text-white">V = l · w · h</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Silindr', 'Цилиндр', 'Cylinder')}</span>
                  <span className="text-base font-mono font-bold text-white">V = π r² h</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Shar (Sfera)', 'Сфера (Шар)', 'Sphere')}</span>
                  <span className="text-base font-mono font-bold text-white">V = ⁴⁄₃ π r³</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
                  <span className="text-xs font-bold text-slate-400 block mb-1">{tx('Konus', 'Конус', 'Cone')}</span>
                  <span className="text-base font-mono font-bold text-white">V = ⅓ π r² h</span>
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Key Angular Facts */}
          {unlockSec3Plus && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-900 border border-cyan-800/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">
                {tx('Muhim Qoidalar:', 'Ключевые факты:', 'Key Geometric Facts:')}
              </h4>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                <li>{tx("Aylananing to'liq burchak o'lchovi 360° (yoki 2π radian).", 'Полный угол окружности составляет 360° (или 2π радиан).', 'The number of degrees of arc in a circle is 360 (or 2π radians).')}</li>
                <li>{tx("Istalgan uchburchakning ichki burchaklari yig'indisi 180° ga teng.", 'Сумма углов любого треугольника равна 180°.', 'The sum of the measures in degrees of the angles of a triangle is 180.')}</li>
                <li>{tx("To'g'ri chiziqdagi yoyiq burchak 180° ga teng.", 'Развёрнутый угол на прямой равен 180°.', 'A straight angle measures 180°.')}</li>
              </ul>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-800/80 border-t border-slate-700 text-xs text-slate-400 flex items-center justify-between">
          <span>YU Academy 2026 Reference Sheet</span>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition-colors"
          >
            {tx('Yopish', 'Закрыть', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
