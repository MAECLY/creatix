import { Metadata } from 'next';
import SecurityContent from './SecurityContent';

export const metadata: Metadata = {
  title: 'Security - YouTube Analytics',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SecurityPage() {
  return <SecurityContent />;
}
