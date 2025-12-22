import { Metadata } from 'next';
import FeedbackContent from './FeedbackContent';

export const metadata: Metadata = {
  title: 'Feedback - Creatix YT',
  robots: {
    index: false,
    follow: false,
  },
};

export default function FeedbackPage() {
  return <FeedbackContent />;
}
