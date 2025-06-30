
import { DashboardPage } from '@/components/dashboard-page';
import { ProfileClient } from './profile-client';

export default function ProfilePage() {
  return (
    <DashboardPage title="User Profile">
      <ProfileClient />
    </DashboardPage>
  );
}
