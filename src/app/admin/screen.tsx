'use client';

import { useRouter } from 'next/navigation';
import AdminModal from '@/components/AdminModal';

export default function AdminScreen() {
  const router = useRouter();

  return <AdminModal isOpen onClose={() => router.replace('/')} />;
}
