'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Printer, X, Download, Pencil, Lock } from 'lucide-react';
import { sound } from '@/lib/sound';
import { useAuth } from '@/lib/auth-store';
import { useLanguage } from '@/lib/i18n';
import { useGamification } from '@/lib/xp-store';
import { YuBookEmblem } from '@/components/YuLogo';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  examTitle: string;
  scoreDisplay: string;
  percentile: string;
  initialCandidateName?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImgSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 1800);
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

export default function CertificateModal({
  isOpen,
  onClose,
  examTitle,
  scoreDisplay,
  percentile,
  initialCandidateName,
}: CertificateModalProps) {
  const { tx } = useLanguage();
  const { user } = useAuth();
  const { quota, certDownloadsUsed, recordCertDownload } = useGamification();
  const [candidateName, setCandidateName] = useState(
    initialCandidateName || user?.name || "O'quvchi"
  );
  const [certCode, setCertCode] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [certTheme, setCertTheme] = useState<'ivory' | 'royal_dark'>('ivory');
  const [verifiedInfo, setVerifiedInfo] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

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
    setStatusMsg(null);

    const now = new Date();
    setIssueDate(
      now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    );
  }, [isOpen, user, initialCandidateName]);

  if (!isOpen) return null;

  const cleanName = candidateName.trim() || "O'quvchi";
  const nameLen = cleanName.length;
  const displayNameSizeClass =
    nameLen > 38
      ? 'text-sm sm:text-xl'
      : nameLen > 28
      ? 'text-base sm:text-2xl'
      : nameLen > 20
      ? 'text-lg sm:text-3xl'
      : 'text-2xl sm:text-4xl';

  const renderCertificateCanvas = async (): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    const isIvory = certTheme === 'ivory';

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

    ctx.strokeStyle = isIvory ? '#B45309' : '#F59E0B';
    ctx.lineWidth = 14;
    ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

    ctx.strokeStyle = isIvory ? 'rgba(180,83,9,0.4)' : 'rgba(245,158,11,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

    const [logoImg, sig1, sig2] = await Promise.all([
      loadImgSafe('/icons/yu-reader-192.png'),
      loadImgSafe('/assets/images/signatures/signature_academic_director.png'),
      loadImgSafe('/assets/images/signatures/signature_lead_examiner.png'),
    ]);

    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, canvas.width / 2 - 48, 72, 96, 96, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#D97706';
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(logoImg, canvas.width / 2 - 44, 76, 88, 88);
      ctx.restore();
    }

    ctx.fillStyle = isIvory ? '#B45309' : '#FBBF24';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YU ACADEMY  •  OFFICIAL STANDARDIZED ASSESSMENT', canvas.width / 2, 202);

    ctx.fillStyle = isIvory ? '#0E1E40' : '#FFFFFF';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('Certificate of Achievement', canvas.width / 2, 272);

    ctx.fillStyle = isIvory ? '#475569' : '#94A3B8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('THIS OFFICIAL CREDENTIAL CONFIRMS THAT', canvas.width / 2, 332);

    // Dynamically shrink font until full name fits comfortably and underline hugs exact text
    let fontPx = 56;
    ctx.font = `bold ${fontPx}px Georgia, serif`;
    while (ctx.measureText(cleanName).width > 1280 && fontPx > 18) {
      fontPx -= 2;
      ctx.font = `bold ${fontPx}px Georgia, serif`;
    }
    ctx.fillStyle = isIvory ? '#0E1E40' : '#FCD34D';
    ctx.fillText(cleanName, canvas.width / 2, 418);

    const textW = ctx.measureText(cleanName).width;
    const lineW = Math.max(220, Math.min(1340, textW + 64));
    ctx.strokeStyle = isIvory ? '#B45309' : '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo((canvas.width - lineW) / 2, 442);
    ctx.lineTo((canvas.width + lineW) / 2, 442);
    ctx.stroke();

    ctx.fillStyle = isIvory ? '#334155' : '#CBD5E1';
    ctx.font = '24px sans-serif';
    ctx.fillText('has successfully completed the standardized assessment for', canvas.width / 2, 505);
    ctx.fillStyle = isIvory ? '#0F172A' : '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(examTitle.slice(0, 78), canvas.width / 2, 550);

    drawRoundedRect(ctx, canvas.width / 2 - 360, 595, 720, 145, 24);
    ctx.fillStyle = isIvory ? 'rgba(254, 243, 199, 0.55)' : 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = isIvory ? '#F59E0B' : 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = isIvory ? '#B45309' : '#FBBF24';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('OFFICIAL SCORE', canvas.width / 2 - 180, 645);
    ctx.fillText('PERCENTILE STATUS', canvas.width / 2 + 180, 645);

    ctx.fillStyle = isIvory ? '#0E1E40' : '#FFFFFF';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(scoreDisplay, canvas.width / 2 - 180, 702);
    ctx.fillStyle = isIvory ? '#059669' : '#34D399';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(percentile.slice(0, 26), canvas.width / 2 + 180, 702);

    if (!isIvory) {
      // Subtle warm ivory signature plaques on Royal Dark background so ink is crisp across all browsers
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
      drawRoundedRect(ctx, 220, 770, 260, 102, 16);
      ctx.fill();
      drawRoundedRect(ctx, 1120, 770, 260, 102, 16);
      ctx.fill();
      ctx.restore();
    }
    if (sig1) ctx.drawImage(sig1, 240, 774, 220, 94);
    if (sig2) ctx.drawImage(sig2, 1140, 774, 220, 94);

    ctx.strokeStyle = isIvory ? '#475569' : '#64748B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(210, 878);
    ctx.lineTo(490, 878);
    ctx.moveTo(1110, 878);
    ctx.lineTo(1390, 878);
    ctx.stroke();

    ctx.fillStyle = isIvory ? '#0F172A' : '#E2E8F0';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Head of Academic Board', 350, 912);
    ctx.fillText('Chief Assessment Officer', 1250, 912);
    ctx.fillStyle = isIvory ? '#64748B' : '#94A3B8';
    ctx.font = '18px sans-serif';
    ctx.fillText('Prof. D. Campbell, Ph.D.', 350, 944);
    ctx.fillText('Dr. E. Harrison, M.Ed.', 1250, 944);

    ctx.fillStyle = isIvory ? '#0E1E40' : '#93C5FD';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(certCode, canvas.width / 2, 912);
    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('VERIFIED OFFICIAL CREDENTIAL', canvas.width / 2, 944);

    ctx.fillStyle = isIvory ? '#64748B' : '#94A3B8';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Issue Date: ${issueDate}   •   yuacademy.uz/verify/${certCode}`, canvas.width / 2, 1025);

    return canvas;
  };

  const handleDownloadPng = async () => {
    sound.playClick();
    if (!quota.fullAccess && certDownloadsUsed >= quota.maxCertificates) {
      sound.playError();
      setStatusMsg(
        `Tarif limiti tugadi (${certDownloadsUsed}/${quota.maxCertificates} sertifikat). Cheksiz sertifikatlar uchun Plus, Pro yoki Premium tarifiga o'ting.`
      );
      return;
    }
    setExporting('png');
    setStatusMsg(null);
    try {
      const canvas = await renderCertificateCanvas();
      const fileName = `${cleanName.replace(/\s+/g, '_')}_YU_Certificate.png`;
      await new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          const href = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = href;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          if (blob) setTimeout(() => URL.revokeObjectURL(href), 2000);
          resolve();
        }, 'image/png');
      });
      recordCertDownload();
      sound.playSuccess();
      setStatusMsg(`✓ Sertifikat PNG shaklida yuklab olindi (${fileName})`);
    } catch {
      sound.playError();
      setStatusMsg("Yuklab olishda xatolik yuz berdi. 'Chop Etish / PDF Saqlash' tugmasini bosing.");
    } finally {
      setExporting(null);
    }
  };

  const handlePrintPdf = async () => {
    sound.playClick();
    if (!quota.fullAccess && certDownloadsUsed >= quota.maxCertificates) {
      sound.playError();
      setStatusMsg(
        `Tarif limiti tugadi (${certDownloadsUsed}/${quota.maxCertificates} sertifikat). Cheksiz sertifikatlar uchun Plus, Pro yoki Premium tarifiga o'ting.`
      );
      return;
    }
    recordCertDownload();
    setExporting('pdf');
    setStatusMsg(null);
    try {
      const canvas = await renderCertificateCanvas();
      const dataUrl = canvas.toDataURL('image/png');

      // Print ONLY the crisp 1-page certificate image inside an isolated iframe after image decode
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '2px';
      iframe.style.height = '2px';
      iframe.style.opacity = '0.01';
      iframe.style.pointerEvents = 'none';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc && iframe.contentWindow) {
        let printed = false;
        const triggerPrint = () => {
          if (printed) return;
          printed = true;
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch {
            window.print();
          }
          setTimeout(() => {
            try {
              if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            } catch {}
          }, 4000);
        };

        doc.open();
        doc.write(
          `<!doctype html><html><head><title>${cleanName} - YU Academy Certificate</title><style>@page{size:landscape;margin:0}html,body{margin:0;padding:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff}img{width:100vw;height:auto;max-height:100vh;object-fit:contain;display:block}</style></head><body><img id="yu-cert-img" src="${dataUrl}" /></body></html>`
        );
        doc.close();

        const imgEl = doc.getElementById('yu-cert-img') as HTMLImageElement | null;
        if (imgEl && !imgEl.complete) {
          imgEl.onload = () => setTimeout(triggerPrint, 80);
          imgEl.onerror = () => triggerPrint();
          setTimeout(triggerPrint, 900);
        } else {
          setTimeout(triggerPrint, 120);
        }
        setStatusMsg('✓ Chop etish / PDF oynasi tayyorlandi');
      } else {
        window.print();
      }
    } catch {
      window.print();
    } finally {
      setExporting(null);
    }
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

  return (
    <div className="certificate-modal-overlay active fixed inset-0 z-[100000] overflow-y-auto bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200 pt-6 sm:pt-10 pb-12 px-3 sm:px-6">
      <div className="certificate-dialog relative w-full max-w-4xl mx-auto bg-slate-900 border border-slate-700/80 rounded-3xl p-4 sm:p-7 shadow-2xl space-y-4">
        {/* Always-Visible Controls + Full Name Editor Bar */}
        <div className="cert-actions-bar print:hidden flex flex-col gap-3 pb-4 border-b border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-200">{tx("Diplom Ko'rinishi:", 'Стиль диплома:', 'Diploma Style:')}</span>
              <div className="flex flex-wrap rounded-xl p-1 bg-slate-800 border border-slate-700 gap-1">
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setCertTheme('ivory'); }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    certTheme === 'ivory'
                      ? 'bg-amber-100 text-amber-950 shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  📜 {tx('Klassik Fil Suyagi (Tavsiya etiladi)', 'Классический Айвори (Рекомендуется)', 'Classic Ivory (Recommended)')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    if (!quota.allowRoyalCert) {
                      sound.playError();
                      setStatusMsg("🔒 Qirollik Ko'k (Royal Dark) dizayni Pro va Premium tariflarida ochiladi.");
                      return;
                    }
                    setCertTheme('royal_dark');
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    !quota.allowRoyalCert
                      ? 'text-slate-400 opacity-75 hover:opacity-100'
                      : certTheme === 'royal_dark'
                      ? 'bg-[#1D396A] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  🌌 {tx('Royal Qora Oltin', 'Королевский тёмно-золотой', 'Royal Dark Gold')}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => { sound.playClick(); onClose(); }}
              className="modal-close-btn p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer shrink-0"
              title={tx('Yopish', 'Закрыть', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dedicated Name Input Box so certificate text never clips */}
          <div className="flex flex-wrap items-center gap-2.5 bg-slate-800/70 border border-slate-700/80 rounded-2xl px-3.5 py-2.5">
            <label htmlFor="yu-cert-name-input" className="text-xs font-bold text-slate-300 flex items-center gap-1.5 shrink-0">
              <Pencil className="w-3.5 h-3.5 text-amber-400" />
              <span>{tx('Ism va Familiyangiz:', 'Имя и Фамилия:', 'Full Name:')}</span>
            </label>
            <input
              id="yu-cert-name-input"
              ref={nameInputRef}
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder={tx("To'liq ism-sharifingizni kiriting...", 'Введите ваше полное имя...', 'Enter your full name...')}
              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-600 focus:border-amber-400 text-sm font-bold text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Visual Certificate Preview Frame */}
        <div
          className={`certificate-paper relative rounded-2xl p-6 sm:p-11 text-center shadow-2xl overflow-hidden transition-all duration-300 ${
            certTheme === 'ivory'
              ? 'bg-[#FFFDF7] text-slate-900 border-8 border-amber-600/70 shadow-amber-900/20'
              : 'bg-gradient-to-b from-[#071022] via-[#0E1E40] to-[#071022] text-white border-8 border-amber-500/60 shadow-black/60'
          }`}
        >
          <div className="absolute top-3 left-3 w-12 h-12 border-t-4 border-l-4 border-amber-500/70" />
          <div className="absolute top-3 right-3 w-12 h-12 border-t-4 border-r-4 border-amber-500/70" />
          <div className="absolute bottom-3 left-3 w-12 h-12 border-b-4 border-l-4 border-amber-500/70" />
          <div className="absolute bottom-3 right-3 w-12 h-12 border-b-4 border-r-4 border-amber-500/70" />

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-1 shadow-xl mb-4 border-2 border-amber-500/70">
            <YuBookEmblem className="w-full h-full" />
          </div>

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

          {/* Pure Inline-Block Auto-Expanding Name & Matching Underline (ZERO Clipping Possible) */}
          <div className="w-full flex justify-center mb-2 px-2">
            <button
              type="button"
              onClick={() => nameInputRef.current?.focus()}
              title="Ismni o'zgartirish uchun yuqoridagi maydonga yozing"
              className={`inline-block max-w-full min-w-[160px] px-5 pb-1.5 border-b-2 text-center font-serif font-black break-words [overflow-wrap:anywhere] cursor-text transition-all ${displayNameSizeClass} ${
                certTheme === 'ivory'
                  ? 'text-[#0E1E40] border-amber-600/80'
                  : 'text-amber-300 border-amber-400/70'
              }`}
            >
              {cleanName}
            </button>
          </div>

          <p className="print:hidden text-[11px] text-slate-400 mb-6 italic">
            (Ostki chiziq ism uzunligiga avtomatik moslashadi • Yuqoridan ismingizni tahrirlashingiz mumkin)
          </p>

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

          {/* Score Box */}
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

          {/* Signatures & Verification Grid */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-3 items-end gap-6 max-w-2xl mx-auto pt-5 border-t ${
              certTheme === 'ivory' ? 'border-amber-300' : 'border-slate-800'
            }`}
          >
            <div className="flex flex-col items-center">
              <div className="h-16 sm:h-20 flex items-end justify-center mb-1">
                <img
                  src="/assets/images/signatures/signature_academic_director.png"
                  alt="Academic Director Signature"
                  className={`max-h-16 sm:max-h-20 max-w-[170px] object-contain -rotate-2 ${
                    certTheme === 'royal_dark'
                      ? 'filter invert grayscale brightness-200'
                      : 'mix-blend-multiply contrast-125'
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

            <div className="flex flex-col items-center">
              <div className="h-16 sm:h-20 flex items-end justify-center mb-1">
                <img
                  src="/assets/images/signatures/signature_lead_examiner.png"
                  alt="Lead Examiner Signature"
                  className={`max-h-16 sm:max-h-20 max-w-[170px] object-contain rotate-1 ${
                    certTheme === 'royal_dark'
                      ? 'filter invert grayscale brightness-200'
                      : 'mix-blend-multiply contrast-125'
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

        {(verifiedInfo || statusMsg) && (
          <div className="print:hidden p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold text-center">
            {statusMsg || verifiedInfo}
          </div>
        )}

        {/* Action Controls */}
        <div className="cert-actions-bar print:hidden flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting !== null}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{exporting === 'png' ? tx('Tayyorlanmoqda...', 'Подготовка...', 'Preparing...') : tx('Rasm (PNG) Yuklab Olish', 'Скачать изображение (PNG)', 'Download PNG')}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={exporting !== null}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            <span>{exporting === 'pdf' ? tx('Tayyorlanmoqda...', 'Подготовка...', 'Preparing...') : tx('Chop Etish / PDF Saqlash', 'Печать / Сохранить PDF', 'Print / Save PDF')}</span>
          </button>

          <button
            type="button"
            onClick={handleVerifyInline}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-2 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{tx('Reestrda Tekshirish', 'Проверить в реестре', 'Verify in Registry')}</span>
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
            <span>{tx('Yopish', 'Закрыть', 'Close')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
