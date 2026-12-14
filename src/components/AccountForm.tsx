'use client';

import { ClerkProvider, SignIn, SignUp } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';

interface AccountFormProps {
  mode: 'login' | 'register';
}

const appearance = {
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full max-w-full shadow-none',
    footerAction: 'hidden',
  },
};

export default function AccountForm({ mode }: AccountFormProps) {
  const pathname = usePathname();
  const destination = /^\/(sat|ielts|tests|dictionary|questions|guides)(?:\/[a-z-]+)?$/.test(pathname)
    ? pathname
    : '/';
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) {
    return <p role="status" className="text-sm">Email orqali akkaunt ochish hozircha mavjud emas.</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {mode === 'register'
          ? 'Email manzilingizni yozing va Yu Academy uchun yangi parol yarating.'
          : 'Email manzilingizni va Yu Academy uchun yaratgan parolingizni yozing.'}
      </p>
      <ClerkProvider publishableKey={publishableKey}>
        {mode === 'login'
          ? <SignIn appearance={appearance} routing="hash" forceRedirectUrl={destination} />
          : <SignUp appearance={appearance} routing="hash" forceRedirectUrl={destination} />}
      </ClerkProvider>
    </div>
  );
}
