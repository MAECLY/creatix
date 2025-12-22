import { Metadata } from 'next';
import NotificationsContent from './NotificationsContent';

export const metadata: Metadata = {
  title: 'Notifications - Creatix YT',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotificationsPage() {
  return <NotificationsContent />;
}
