'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DictionaryModal from '@/components/DictionaryModal';

export default function DictionaryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-8">
        <DictionaryModal isOpen={true} inline={true} />
      </main>
      <Footer />
    </div>
  );
}
