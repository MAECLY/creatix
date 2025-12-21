import { Metadata } from 'next';
import PremiumContent from './PremiumContent';

export const metadata: Metadata = {
  title: 'Premium Status - Creatix',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PremiumPage() {
  return <PremiumContent />;
}
