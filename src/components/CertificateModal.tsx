'use client';

import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, Printer, CheckCircle2, X, Download, Sparkles } from 'lucide-react';
import { sound } from '@/lib/sound';
import { useAuth } from '@/lib/auth-store';
import { YuBookEmblem } from '@/components/YuLogo';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  examTitle: string;
  scoreDisplay: string;
  percentile: string;
  initialCandidateName?: string;
}

export default function CertificateModal({
  isOpen,
  onClose,
  examTitle,
  scoreDisplay,
  percentile,
  initialCandidateName,
}: CertificateModalProps) {
  const { user } = useAuth();
  const [candidateName, setCandidateName] = useState(
    initialCandidateName || user?.name || "O'quvchi"
  );
  const [certCode, setCertCode] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [certTheme, setCertTheme] = useState<'ivory' | 'royal_dark'>('ivory');
  const [verifiedInfo, setVerifiedInfo] = useState<string | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (user?.name) {
      setCandidateName(user.name);
    } else if (initialCandidateName) {
      setCandidateName(initialCandidateName);
    }

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    setCertCode(`YU-2026-CERT-${randomNum}`);
    setVerifiedInfo(null);

    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    setIssueDate(formatted);
  }, [isOpen, user, initialCandidateName]);

  if (!isOpen) return null;

  const cleanName = candidateName.trim() || "O'quvchi";
  const nameLength = cleanName.length;
  const nameSizeClass =
    nameLength > 42
      ? 'text-base sm:text-xl leading-snug'
      : nameLength > 28
      ? 'text-lg sm:text-2xl leading-snug'
      : nameLength > 18
      ? 'text-xl sm:text-3xl leading-tight'
      : 'text-2xl sm:text-4xl leading-tight';

  const handlePrint = () => {
    sound.playClick();
    window.print();
  };

  const handleVerifyInline = async () => {
    sound.playClick();
    try {
      const url = `/api/verify-certificate?id=${encodeURIComponent(certCode)}&name=${encodeURIComponent(cleanName)}&exam=${encodeURIComponent(examTitle)}&score=${encodeURIComponent(scoreDisplay)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data?.success && data?.data?.valid) {
        sound.playSuccess();
        setVerifiedInfo(
          `✓ Rasmiy tasdiqlandi: ${data.data.certificateId} • ${data.data.candidateName} (${data.data.scoreDisplay})`
        );
      } else {
        sound.playError();
        setVerifiedInfo(data?.error || 'Sertifikat tasdiqlanmadi');
      }
    } catch {
      sound.playError();
      setVerifiedInfo("Reestr bilan aloqa xatosi. Qaytadan urinib ko'ring.");
    }
  };

  const handleDownloadPng = async () => {
    sound.playClick();
    setDownloadingPng(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const isIvory = certTheme === 'ivory';

      // Background
      if (isIvory) {
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#071022');
        grad.addColorStop(0.5, '#0E1E40');
        grad.addColorStop(1, '#09142B');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Outer gold frame
      ctx.strokeStyle = isIvory ? '#B45309' : '#F59E0B';
      ctx.lineWidth = 14;
      ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

      ctx.strokeStyle = isIvory ? 'rgba(180,83,9,0.4)' : 'rgba(245,158,11,0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

      // Gold badge header
      ctx.fillStyle = isIvory ? '#B45309' : '#FBBF24';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('YU ACADEMY  •  OFFICIAL STANDARDIZED ASSESSMENT', canvas.width / 2, 145);

      ctx.fillStyle = isIvory ? '#0E1E40' : '#FFFFFF';
      ctx.font = 'bold 58px Georgia, serif';
      ctx.fillText('Certificate of Achievement', canvas.width / 2, 225);

      ctx.fillStyle = isIvory ? '#475569' : '#94A3B8';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('THIS OFFICIAL CREDENTIAL CONFIRMS THAT', canvas.width / 2, 295);

      // Candidate Full Name + Auto-sized underline
      let fontPx = 56;
      ctx.font = `bold ${fontPx}px Georgia, serif`;
      while (ctx.measureText(cleanName).width > 1220 && fontPx > 26) {
        fontPx -= 2;
        ctx.font = `bold ${fontPx}px Georgia, serif`;
      }
      ctx.fillStyle = isIvory ? '#0E1E40' : '#FCD34D';
      ctx.fillText(cleanName, canvas.width / 2, 392);

      const nameWidth = Math.max(360, Math.min(1300, ctx.measureText(cleanName).width + 90));
      ctx.strokeStyle = isIvory ? '#B45309' : '#F59E0B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo((canvas.width - nameWidth) / 2, 416);
      ctx.lineTo((canvas.width + nameWidth) / 2, 416);
      ctx.stroke();

      // Exam Title
      ctx.fillStyle = isIvory ? '#334155' : '#CBD5E1';
      ctx.font = '24px sans-serif';
      ctx.fillText('has successfully completed the standardized assessment for', canvas.width / 2, 488);
      ctx.fillStyle = isIvory ? '#0F172A' : '#FFFFFF';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(examTitle, canvas.width / 2, 534);

      // Score Card
      ctx.fillStyle = isIvory ? 'rgba(254, 243, 199, 0.55)' : 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = isIvory ? '#F59E0B' : 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 360, 585, 720, 145, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isIvory ? '#B45309' : '#FBBF24';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('OFFICIAL SCORE', canvas.width / 2 - 180, 635);
      ctx.fillText('PERCENTILE STATUS', canvas.width / 2 + 180, 635);

      ctx.fillStyle = isIvory ? '#0E1E40' : '#FFFFFF';
      ctx.font = 'bold 40px monospace';
      ctx.fillText(scoreDisplay, canvas.width / 2 - 180, 692);
      ctx.fillStyle = isIvory ? '#059669' : '#34D399';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(percentile.slice(0, 26), canvas.width / 2 + 180, 692);

      // Signatures & Serial
      ctx.fillStyle = isIvory ? '#0F172A' : '#E2E8F0';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('Head of Academic Board', 350, 910);
      ctx.fillText('Chief Assessment Officer', 1250, 910);
      ctx.fillStyle = isIvory ? '#64748B' : '#94A3B8';
      ctx.font = '18px sans-serif';
      ctx.fillText('Prof. D. Campbell, Ph.D.', 350, 942);
      ctx.fillText('Dr. E. Harrison, M.Ed.', 1250, 942);

      ctx.fillStyle = isIvory ? '#0E1E40' : '#93C5FD';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(certCode, canvas.width / 2, 915);
      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('VERIFIED OFFICIAL CREDENTIAL', canvas.width / 2, 946);

      ctx.fillStyle = isIvory ? '#64748B' : '#94A3B8';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Issue Date: ${issueDate}   •   yuacademy.uz/verify/${certCode}`, canvas.width / 2, 1025);

      const link = document.createElement('a');
      link.download = `${cleanName.replace(/\s+/g, '_')}_YU_Certificate.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      sound.playSuccess();
    } catch (e) {
      console.error('PNG certificate export error:', e);
      sound.playError();
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div className="certificate-modal-overlay fixed inset-0 z-[110] overflow-y-auto bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 flex items-start justify-center p-3 sm:p-6">
      <div className="certificate-dialog relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl p-4 sm:p-7 shadow-2xl my-auto">
        {/* Controls Bar */}
        <div className="cert-actions-bar print:hidden flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-300">Diplom Ko&apos;rinishi:</span>
            <div className="flex flex-wrap rounded-xl p-1 bg-slate-800 border border-slate-700 gap-1">
              <button
                type="button"
                onClick={() => { sound.playClick(); setCertTheme('ivory'); }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  certTheme === 'ivory'
                    ? 'bg-amber-100 text-amber-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                📜 Klassik Fil Suyagi (Tavsiya etiladi)
              </button>
              <button
                type="button"
                onClick={() => { sound.playClick(); setCertTheme('royal_dark'); }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  certTheme === 'royal_dark'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🌌 Royal Qora Oltin
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { sound.playClick(); onClose(); }}
            className="modal-close-btn p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer shrink-0"
            title="Yopish (Chiqish)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Frame (Optimized for Screen & Print) */}
        <div
          className={`certificate-paper relative rounded-2xl p-6 sm:p-11 text-center shadow-2xl overflow-hidden transition-all duration-300 ${
            certTheme === 'ivory'
              ? 'bg-[#FFFDF7] text-slate-900 border-8 border-amber-600/70 shadow-amber-900/20'
              : 'bg-gradient-to-b from-[#071022] via-[#0E1E40] to-[#071022] text-white border-8 border-amber-500/60 shadow-black/60'
          }`}
        >
          {/* Decorative Corners */}
          <div className="absolute top-3 left-3 w-12 h-12 border-t-4 border-l-4 border-amber-500/70" />
          <div className="absolute top-3 right-3 w-12 h-12 border-t-4 border-r-4 border-amber-500/70" />
          <div className="absolute bottom-3 left-3 w-12 h-12 border-b-4 border-l-4 border-amber-500/70" />
          <div className="absolute bottom-3 right-3 w-12 h-12 border-b-4 border-r-4 border-amber-500/70" />

          {/* Seal / Official YU Academy Emblem */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-1 shadow-xl mb-4 border-2 border-amber-500/70">
            <YuBookEmblem className="w-full h-full" />
          </div>

          {/* Certificate Header */}
          <p className={`text-[11px] sm:text-xs uppercase tracking-[0.35em] font-black mb-1 ${certTheme === 'ivory' ? 'text-amber-700' : 'text-amber-400'}`}>
            YU ACADEMY • OFFICIAL STANDARDIZED ASSESSMENT
          </p>
          <h2
            className={`text-2xl sm:text-4xl font-serif font-black tracking-wide mb-3 ${
              certTheme === 'ivory' ? 'text-[#0E1E40]' : 'text-white'
            }`}
          >
            Certificate of Achievement
          </h2>
          <p
            className={`text-xs font-sans tracking-widest uppercase mb-5 ${
              certTheme === 'ivory' ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            This official credential confirms that
          </p>

          {/* Auto-Expanding Full Name Box with Responsive Line */}
          <div className="flex justify-center w-full mb-2 px-2">
            <div
              className={`relative inline-grid items-center justify-items-center min-w-[240px] max-w-full border-b-2 pb-1.5 transition-all duration-150 ${
                certTheme === 'ivory'
                  ? 'border-amber-600/80 focus-within:border-amber-700'
                  : 'border-amber-400/70 focus-within:border-amber-300'
              }`}
            >
              {/* Mirror sizer dynamically sets exact width & multi-line wrap height so underline grows with name and nothing clips */}
              <span
                aria-hidden="true"
                className={`col-start-1 row-start-1 invisible whitespace-pre-wrap break-words text-center font-serif font-black px-5 max-w-2xl ${nameSizeClass}`}
              >
                {candidateName || 'Ism va Familiyangizni kiriting'}
              </span>
              <textarea
                rows={1}
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value.replace(/\r?\n/g, ' '))}
                placeholder="Ism va Familiyangizni kiriting"
                aria-label="Sertifikat egasining to'liq ismi"
                className={`col-start-1 row-start-1 w-full h-full resize-none overflow-hidden bg-transparent text-center font-serif font-black px-5 focus:outline-none ${nameSizeClass} ${
                  certTheme === 'ivory' ? 'text-[#0E1E40]' : 'text-amber-300'
                }`}
              />
            </div>
          </div>

          <p className="print:hidden text-[11px] text-slate-400 mb-6 italic">
            (Ismingiz uzunligiga qarab ostki chiziq avtomatik kengayadi • O&apos;zgartirish uchun ustiga bosing)
          </p>

          {/* Achievement Description */}
          <p
            className={`text-xs sm:text-sm max-w-xl mx-auto leading-relaxed mb-6 font-sans ${
              certTheme === 'ivory' ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            has successfully completed the full-length standardized examination for <br />
            <strong className={certTheme === 'ivory' ? 'text-[#0E1E40] font-bold' : 'text-white font-bold'}>
              {examTitle}
            </strong>{' '}
            under strict College Board &amp; Cambridge assessment criteria, exhibiting high academic proficiency and analytical acumen.
          </p>

          {/* Official Score Display */}
          <div
            className={`grid grid-cols-2 gap-4 max-w-md mx-auto p-4 rounded-2xl mb-8 border ${
              certTheme === 'ivory'
                ? 'bg-amber-50/70 border-amber-300 text-slate-900 shadow-sm'
                : 'bg-slate-900/90 border-amber-500/30 text-white'
            }`}
          >
            <div className="text-center">
              <span className={`text-[10px] uppercase font-bold tracking-wider block ${certTheme === 'ivory' ? 'text-amber-700' : 'text-amber-400'}`}>
                Official Score
              </span>
              <span
                className={`text-2xl sm:text-3xl font-black font-mono ${
                  certTheme === 'ivory' ? 'text-[#0E1E40]' : 'text-white'
                }`}
              >
                {scoreDisplay}
              </span>
            </div>
            <div
              className={`text-center border-l ${
                certTheme === 'ivory' ? 'border-amber-200' : 'border-slate-700'
              }`}
            >
              <span className={`text-[10px] uppercase font-bold tracking-wider block ${certTheme === 'ivory' ? 'text-amber-700' : 'text-amber-400'}`}>
                Percentile Status
              </span>
              <span className={`text-lg sm:text-xl font-black font-mono ${certTheme === 'ivory' ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {percentile}
              </span>
            </div>
          </div>

          {/* Prominent Large Signatures & Verification Grid */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-3 items-end gap-6 max-w-2xl mx-auto pt-5 border-t ${
              certTheme === 'ivory' ? 'border-amber-300' : 'border-slate-800'
            }`}
          >
            {/* Signature 1: Academic Director */}
            <div className="flex flex-col items-center">
              <div className="h-16 sm:h-20 flex items-end justify-center mb-1">
                <img
                  src="/assets/images/signatures/signature_academic_director.png"
                  alt="Academic Director Signature"
                  className={`max-h-16 sm:max-h-20 max-w-[170px] object-contain -rotate-2 ${
                    certTheme === 'royal_dark'
                      ? 'filter invert brightness-200 contrast-125'
                      : 'contrast-125'
                  }`}
                />
              </div>
              <div
                className={`w-full border-t-2 pt-1 text-center ${
                  certTheme === 'ivory' ? 'border-slate-600' : 'border-slate-500'
                }`}
              >
                <span className={`text-xs sm:text-sm font-bold block ${certTheme === 'ivory' ? 'text-slate-950' : 'text-slate-100'}`}>
                  Head of Academic Board
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Prof. D. Campbell, Ph.D.
                </span>
              </div>
            </div>

            {/* Central Verification Badge */}
            <div className="flex flex-col items-center justify-center">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md mb-1 border ${
                  certTheme === 'ivory'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-slate-900 text-emerald-400 border-emerald-500/40'
                }`}
              >
                <ShieldCheck className="w-8 h-8" />
              </div>
              <span className={`text-[10px] sm:text-xs font-mono font-bold block ${certTheme === 'ivory' ? 'text-slate-800' : 'text-slate-300'}`}>
                {certCode}
              </span>
              <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                VERIFIED OFFICIAL
              </span>
            </div>

            {/* Signature 2: Chief Assessment Officer */}
            <div className="flex flex-col items-center">
              <div className="h-16 sm:h-20 flex items-end justify-center mb-1">
                <img
                  src="/assets/images/signatures/signature_lead_examiner.png"
                  alt="Lead Examiner Signature"
                  className={`max-h-16 sm:max-h-20 max-w-[170px] object-contain rotate-1 ${
                    certTheme === 'royal_dark'
                      ? 'filter invert brightness-200 contrast-125'
                      : 'contrast-125'
                  }`}
                />
              </div>
              <div
                className={`w-full border-t-2 pt-1 text-center ${
                  certTheme === 'ivory' ? 'border-slate-600' : 'border-slate-500'
                }`}
              >
                <span className={`text-xs sm:text-sm font-bold block ${certTheme === 'ivory' ? 'text-slate-950' : 'text-slate-100'}`}>
                  Chief Assessment Officer
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Dr. E. Harrison, M.Ed.
                </span>
              </div>
            </div>
          </div>

          {/* Footer Meta */}
          <div className={`mt-6 text-[11px] ${certTheme === 'ivory' ? 'text-slate-500' : 'text-slate-400'}`}>
            Issue Date:{' '}
            <strong className={certTheme === 'ivory' ? 'text-slate-800' : 'text-slate-200'}>
              {issueDate}
            </strong>{' '}
            • Verification Registry:{' '}
            <span className="text-sky-600 dark:text-sky-400 font-mono font-medium">
              yuacademy.uz/verify/{certCode}
            </span>
          </div>
        </div>

        {verifiedInfo && (
          <div className="print:hidden mt-4 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold text-center">
            {verifiedInfo}
          </div>
        )}

        {/* Action Controls */}
        <div className="cert-actions-bar print:hidden mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloadingPng}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingPng ? 'Tayyorlanmoqda...' : 'Rasm (PNG) Yuklab Olish'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Chop Etish / PDF Saqlash</span>
          </button>

          <button
            type="button"
            onClick={handleVerifyInline}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-2 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Reestrda Tekshirish</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Yopish</span>
          </button>
        </div>
      </div>
    </div>
  );
}
