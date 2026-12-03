'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'uz' | 'ru' | 'en';

export interface LanguageItem {
  code: Language;
  label: string;
  nativeName: string;
  flag: string;
  desc: string;
}

export const LANGUAGES: LanguageItem[] = [
  {
    code: 'uz',
    label: "O'zbek tili",
    nativeName: "O'zbekcha",
    flag: '🇺🇿',
    desc: 'Platforma asosiy tili',
  },
  {
    code: 'ru',
    label: 'Rus tili',
    nativeName: 'Русский',
    flag: '🇷🇺',
    desc: 'Русская локализация',
  },
  {
    code: 'en',
    label: 'Ingliz tili',
    nativeName: 'English',
    flag: '🇬🇧',
    desc: 'International language',
  },
];

export const YU_TRANSLATIONS: Record<Language, Record<string, string>> = {
  uz: {
    nav_home: 'Asosiy sahifa',
    nav_home_short: 'Asosiy',
    nav_mock: 'SAT Mock',
    nav_ielts: 'IELTS',
    nav_bank: 'Savollar Bazasi',
    nav_bank_short: 'Savollar',
    nav_shadowing: 'Shadowing',
    nav_tools: 'Trenajyorlar',
    btn_register: "Ro'yxatdan o'tish",
    btn_login: 'Kirish',
    streak_days: 'Kun',
    select_language: 'Tilni tanlang',
    theme_mode: 'Mavzu (Rejim)',
    theme_light: '☀️ Kun',
    theme_dark: '🌙 Tun',
    hero_badge: '✨ YU ACADEMY — 2026 DIGITAL SAT & IELTS #1 EKOTIZIMI',
    hero_title_prefix: '1550+ SAT va 8.5+ IELTS Natijasi —',
    hero_title_highlight: 'Ilmiy va Adaptiv',
    hero_title_suffix: 'Yondashuv',
    hero_subtitle: "Rasmiy College Board Bluebook va Cambridge standartlari, o'rnatilgan Desmos grafik kalkulyatori, 6,200+ alohida testlar bazasi (SAT, IELTS, CEFR, TOEFL), 50,500+ lug'at va 1,060+ Shadowing studiyasi.",
    hero_mock_btn: '🎯 SAT Mock Testlar →',
    hero_ielts_btn: '🎓 IELTS Tayyorgarlik →',
    hero_shadowing_btn: '🎙️ Shadowing Studio (1,060+ Rasmiy Gap)',
    active_students: "faol o'quvchilar",
    stat_tests: "Topshirilgan testlar & modullar",
    stat_bank: "6,200+ Alohida Testlar Bazasi (SAT, IELTS, CEFR, TOEFL)",
    stat_rate: "Muvaffaqiyatli topshirish ko'rsatkichi",
  },
  ru: {
    nav_home: 'Главная',
    nav_home_short: 'Главная',
    nav_mock: 'SAT Mock',
    nav_ielts: 'IELTS',
    nav_bank: 'База вопросов',
    nav_bank_short: 'Вопросы',
    nav_shadowing: 'Shadowing',
    nav_tools: 'Тренажеры',
    btn_register: 'Регистрация',
    btn_login: 'Войти',
    streak_days: 'Дней',
    select_language: 'Выберите язык',
    theme_mode: 'Тема (Режим)',
    theme_light: '☀️ День',
    theme_dark: '🌙 Ночь',
    hero_badge: '✨ YU ACADEMY — #1 ОБРАЗОВАТЕЛЬНАЯ ЭКОСИСТЕМА SAT И IELTS 2026',
    hero_title_prefix: 'Результат 1550+ SAT и 8.5+ IELTS —',
    hero_title_highlight: 'Научный и Адаптивный',
    hero_title_suffix: 'Подход',
    hero_subtitle: 'Официальные стандарты College Board Bluebook и Cambridge, встроенный калькулятор Desmos, база из 6,200+ отдельных тестов (SAT, IELTS, CEFR, TOEFL), словарь 50,500+ слов и студия Shadowing 1,060+ фраз.',
    hero_mock_btn: '🎯 SAT Mock Тесты →',
    hero_ielts_btn: '🎓 Подготовка к IELTS →',
    hero_shadowing_btn: '🎙️ Студия Shadowing (1,060+ Фраз IELTS & SAT)',
    active_students: 'активных учеников',
    stat_tests: 'Пройдено тестов и модулей',
    stat_bank: 'База из 6,200+ отдельных тестов (SAT, IELTS, CEFR, TOEFL)',
    stat_rate: 'Успешная сдача экзаменов',
  },
  en: {
    nav_home: 'Home',
    nav_home_short: 'Home',
    nav_mock: 'SAT Mock',
    nav_ielts: 'IELTS',
    nav_bank: 'Question Bank',
    nav_bank_short: 'Questions',
    nav_shadowing: 'Shadowing',
    nav_tools: 'Practice Labs',
    btn_register: 'Sign Up',
    btn_login: 'Log In',
    streak_days: 'Days',
    select_language: 'Select Language',
    theme_mode: 'Theme (Mode)',
    theme_light: '☀️ Light',
    theme_dark: '🌙 Dark',
    hero_badge: '✨ YU ACADEMY — 2026 DIGITAL SAT & IELTS #1 EDTECH ECOSYSTEM',
    hero_title_prefix: '1550+ SAT & 8.5+ IELTS Score —',
    hero_title_highlight: 'Scientific & Adaptive',
    hero_title_suffix: 'Approach',
    hero_subtitle: 'Official College Board Bluebook & Cambridge standards, integrated Desmos calculator, 6,200+ separated tests across SAT/IELTS/CEFR/TOEFL, 50,500+ dictionary, and 1,060+ Shadowing labs.',
    hero_mock_btn: '🎯 SAT Mock Tests →',
    hero_ielts_btn: '🎓 IELTS Prep Hub →',
    hero_shadowing_btn: '🎙️ Shadowing Studio (1,060+ Official Phrases)',
    active_students: 'active students',
    stat_tests: 'Tests & Modules Completed',
    stat_bank: '6,200+ Separated Certificate Tests (SAT, IELTS, CEFR, TOEFL)',
    stat_rate: 'Exam Success Rate',
  },
};

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
  tx: (uz: string, ru: string, en: string) => string;
  currentFlag: string;
  currentLabel: string;
  LANGUAGES: LanguageItem[];
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'uz',
  setLang: () => {},
  t: (key: string, fallback?: string) => fallback || key,
  tx: (uz: string) => uz,
  currentFlag: '🇺🇿',
  currentLabel: "O'zbek tili",
  LANGUAGES,
});

export function pickLang(lang: Language, uz: string, ru: string, en: string): string {
  if (lang === 'ru') return ru;
  if (lang === 'en') return en;
  return uz;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('uz');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem('yu_lang') as Language;
    if (saved && (saved === 'uz' || saved === 'ru' || saved === 'en')) {
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('yu_lang', newLang);
        document.documentElement.lang = newLang;
        window.dispatchEvent(new CustomEvent('yu_lang_changed', { detail: newLang }));
      } catch {}
    }
  };

  const currentItem = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  const t = (key: string, fallback?: string): string => {
    const dict = YU_TRANSLATIONS[lang] || YU_TRANSLATIONS.uz;
    return dict[key] || fallback || key;
  };

  const tx = (uz: string, ru: string, en: string): string => {
    if (lang === 'ru') return ru;
    if (lang === 'en') return en;
    return uz;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t,
        tx,
        currentFlag: currentItem.flag,
        currentLabel: currentItem.label,
        LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
