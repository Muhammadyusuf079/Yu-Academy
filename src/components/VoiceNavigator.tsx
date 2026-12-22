'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

type VoiceAction = 'open-tools' | 'open-mobile-menu' | 'open-shadowing' | 'open-speaking' | 'open-dictionary' | 'open-desmos' | 'open-games';

const pages = [
  { keys: ['bosh sahifa', 'asosiy sahifa', 'home'], href: '/', title: 'Bosh sahifa', summary: 'YU Academy bosh sahifasi. Bu yerda SAT, IELTS, Shadowing va boshqa o‘quv xizmatlarini tanlaysiz.' },
  { keys: ['sat', 'sat mock'], href: '/sat', title: 'SAT Mock', summary: 'SAT sahifasi ochildi. Bu yerda Reading and Writing hamda Math mock testlarini ishlashingiz mumkin.' },
  { keys: ['ielts'], href: '/ielts', title: 'IELTS', summary: 'IELTS sahifasi ochildi. Bu yerda IELTS mashqlari, speaking va shadowing trenajyorlari bor.' },
      { keys: ['lugat', 'lug at', 'dictionary', 'sozlar'], href: '/dictionary', title: 'Lug‘at', summary: 'Lug‘at sahifasi ochildi. Inglizcha so‘zlarni qidiring, ma’nosi va talaffuzini o‘rganing.' },
  { keys: ['savollar', 'savol banki', 'questions'], href: '/questions', title: 'Savollar banki', summary: 'Savollar banki ochildi. IELTS va SAT savollarini mavzu bo‘yicha topishingiz mumkin.' },
  { keys: ['testlar', 'mock test', 'test katalogi'], href: '/tests?catalog=1', title: 'Testlar', summary: 'Testlar katalogi ochildi. Imtihon turini tanlab, mashqni boshlang.' },
  { keys: ['qollanma', 'qollanmalar', 'guides'], href: '/guides', title: 'Qo‘llanmalar', summary: 'Tayyorgarlik qo‘llanmalari ochildi. SAT, IELTS, CEFR va TOEFL bo‘yicha yo‘l-yo‘riqlarni ko‘ring.' },
  { keys: ['sayt haqida', 'biz haqimizda'], href: '/about', title: 'Biz haqimizda', summary: 'YU Academy haqida sahifa ochildi. Loyiha, jamoa va aloqa ma’lumotlari shu yerda.' },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[ʻʼ’`']/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function speakUzbek(text: string) {
  const url = `/api/tts?text=${encodeURIComponent(text)}&gender=female&accent=uz-UZ`;
  const audio = new Audio(url);
  audio.play().catch(() => {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uz-UZ';
    window.speechSynthesis.speak(utterance);
  });
}

export default function VoiceNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const recognitionRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fallbackRef = useRef(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => () => {
    try { recognitionRef.current?.stop(); } catch {}
  }, []);

  const runCommand = (spoken: string) => {
    const command = normalize(spoken);
    setNotice(`Eshitildi: “${spoken}”`);

    if (/(menyu|menu).*(och|korsat|ko rsat)/.test(command)) {
      const action: VoiceAction = /(trenajyor|mashq|instrument|vosita)/.test(command) ? 'open-tools' : 'open-mobile-menu';
      window.dispatchEvent(new CustomEvent('yu-voice-action', { detail: { action } }));
      speakUzbek(action === 'open-tools' ? 'Trenajyorlar menyusini ochdim.' : 'Sayt menyusini ochdim.');
      return;
    }

    const actionMap: Array<{ keys: string[]; action: VoiceAction; response: string }> = [
      { keys: ['shadowing', 'talaffuz mashqi'], action: 'open-shadowing', response: 'Shadowing mashqini ochdim. Inglizcha gapni tinglab, mikrofon orqali takrorlashingiz mumkin.' },
      { keys: ['ai speaking', 'speaking partner', 'gaplashish mashqi'], action: 'open-speaking', response: 'AI Speaking mashqini ochdim. Ingliz tilida gapiring va javobingizni mashq qiling.' },
      { keys: ['desmos', 'grafik kalkulyator'], action: 'open-desmos', response: 'Desmos kalkulyatorini ochdim.' },
      { keys: ['ielts oyin', 'ielts lab', 'ielts trenajyor'], action: 'open-games', response: 'IELTS trenajyorlarini ochdim.' },
    ];
    const actionMatch = actionMap.find((item) => item.keys.some((key) => command.includes(normalize(key))));
    if (actionMatch) {
      window.dispatchEvent(new CustomEvent('yu-voice-action', { detail: { action: actionMatch.action } }));
      speakUzbek(actionMatch.response);
      return;
    }

    const page = pages.find((item) => item.keys.some((key) => command.includes(normalize(key))));
    if (page) {
      if (page.href === '/dictionary' && pathname === '/') {
        window.dispatchEvent(new CustomEvent('yu-voice-action', { detail: { action: 'open-dictionary' } }));
        speakUzbek('Lug‘atni ochdim. Inglizcha so‘zlarning ma’nosi va talaffuzini shu yerda o‘rganing.');
        return;
      }
      if (pathname === page.href) window.scrollTo({ top: 0, behavior: 'smooth' });
      else router.push(page.href);
      speakUzbek(`${page.title} sahifasini ochyapman. ${page.summary}`);
      return;
    }

    setNotice('Buyruq topilmadi. Masalan: “IELTS sahifasini och” yoki “Trenajyorlar menyusini och”.');
    speakUzbek('Buyruqni tushunmadim. IELTS sahifasini och, lug‘atni och yoki trenajyorlar menyusini och deb ayting.');
  };

  const toggleListening = () => {
    if (listening) {
      if (fallbackRef.current && recorderRef.current?.state === 'recording') {
        setNotice('Ovoz matnga aylantirilmoqda…');
        recorderRef.current.stop();
        return;
      }
      try { recognitionRef.current?.stop(); } catch {}
      recognitionRef.current = null;
      setListening(false);
      setNotice('Ovozli boshqaruv to‘xtatildi.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      startRecordedCommand();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'uz-UZ';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const result = event.results?.[event.results.length - 1];
      if (result?.isFinal) runCommand(result[0]?.transcript || '');
    };
    recognition.onerror = (event: any) => {
      if (['language-not-supported', 'service-not-allowed', 'network'].includes(event.error)) {
        try { recognition.stop(); } catch {}
        startRecordedCommand();
      } else {
        const error = event.error === 'not-allowed' ? 'Mikrofon ruxsatini bering.' : 'Ovoz aniqlanmadi. Qayta urinib ko‘ring.';
        setNotice(error);
      }
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) setListening(false);
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      setNotice('Tinglayapman. Masalan: “SAT sahifasini och”.');
    } catch {
      setListening(false);
      setNotice('Mikrofonni ishga tushirib bo‘lmadi. Ruxsatlarni tekshiring.');
    }
  };

  const startRecordedCommand = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('Ovozli buyruq uchun Chrome yoki Edge’da, HTTPS manzilda oching.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      fallbackRef.current = true;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        fallbackRef.current = false;
        setListening(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (!blob.size) { setNotice('Ovoz yozilmadi. Mikrofonni tekshirib qayta urinib ko‘ring.'); return; }
        try {
          const form = new FormData();
          form.append('audio', blob, 'voice-command.webm');
          form.append('language', 'uz');
          const response = await fetch('/api/speech/transcribe', { method: 'POST', body: form });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok || !payload.text) throw new Error(payload.error || 'Ovozni aniqlab bo‘lmadi.');
          runCommand(payload.text);
        } catch (error) {
          setNotice(error instanceof Error ? error.message : 'Ovozli buyruq bajarilmadi.');
        }
      };
      recorder.start();
      setListening(true);
      setNotice('O‘zbekcha buyruqni ayting, tugmani yana bosib yuboring.');
    } catch {
      setListening(false);
      setNotice('Mikrofon ruxsati berilmadi. Brauzer sozlamalaridan mikrofonni yoqing.');
    }
  };

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[100] flex max-w-[min(92vw,360px)] flex-col items-end gap-2">
      {notice && <div className="max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" aria-live="polite">{notice}</div>}
      <button type="button" onClick={toggleListening} aria-label={listening ? 'Ovozli boshqaruvni to‘xtatish' : 'Ovozli boshqaruvni boshlash'} title={listening ? 'Ovozli boshqaruvni to‘xtatish' : 'Ovozli boshqaruv'} className={`flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${listening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950'}`}>
        {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        <span className="sr-only">{listening ? 'Tinglayapman' : 'Ovozli boshqaruv'}</span>
        {listening && <Volume2 className="absolute h-4 w-4 translate-x-3 -translate-y-3 animate-pulse rounded-full bg-white text-rose-600 dark:bg-slate-900" />}
      </button>
    </div>
  );
}
