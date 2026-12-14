import type { Metadata } from 'next';
import AdminScreen from './screen';

export const metadata: Metadata = {
  title: 'Admin paneli',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminScreen />;
}
