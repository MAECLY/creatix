import { Metadata } from 'next';
import ReportsContent from './ReportsContent';

export const metadata: Metadata = {
  title: 'Reports - Creatix YT',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReportsPage() {
  return <ReportsContent />;
}
