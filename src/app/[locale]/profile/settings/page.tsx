import { Metadata } from 'next';
import SettingsContent from './SettingsContent';

export const metadata: Metadata = {
  title: 'Settings - YouTube Analytics',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SettingsPage() {
  return <SettingsContent />;
}
