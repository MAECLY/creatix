import { Metadata } from 'next';
import AccountsContent from './AccountsContent';

export const metadata: Metadata = {
  title: 'Linked Accounts - Creatix YT',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountsPage() {
  return <AccountsContent />;
}
