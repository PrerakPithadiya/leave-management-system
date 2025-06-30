
import { DashboardPage } from '@/components/dashboard-page';
import { ProfileClient } from './profile-client';
import { BackToDashboardButton } from './back-to-dashboard-button';

export default function ProfilePage() {
  return (
    <DashboardPage
      title="User Profile"
      actions={<BackToDashboardButton />}
    >
      <ProfileClient />
    </DashboardPage>
  );
}
