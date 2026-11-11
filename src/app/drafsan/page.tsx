import type { Metadata } from 'next';
import AdminClient from '../admin/AdminClient';

export const metadata: Metadata = {
  title: 'Admin Command',
  robots: { index: false, follow: false },
};

export default function DrafsanPage() {
  return <AdminClient />;
}
